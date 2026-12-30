/* =========================================================================
   Bá Khí — bk-cloud.js
   Lớp Supabase dùng chung: một client duy nhất, Anonymous Auth bền vững,
   nhận diện học sinh bằng họ tên, trung tâm thông báo, changelog và đồng bộ
   tiến trình học tập.

   Nguyên tắc:
   - Chỉ dùng publishable key (xem bk-supabase.config.js). Không có secret.
   - student_id luôn do backend xác định; localStorage chỉ là gợi ý hiển thị.
   - Mọi nội dung từ máy chủ được render bằng textContent (chống XSS).

   Công khai: window.BKCloud
   ========================================================================= */
(function (global) {
    'use strict';

    var D = global.document;
    if (!D || global.BKCloudLoaded) return;
    global.BKCloudLoaded = true;

    var CFG = global.BK_SUPABASE || {};
    var IDENTITY_KEY = 'bakhiStudent.v1';
    var ADMIN_KEY = 'bakhiAdmin.v1';
    var DEV_KEY = 'bakhiDev.v1';
    var NOTIFY_READ_KEY = 'bakhiNotifyReads.v1';
    /* 8.5.5 — id thông báo người học đã XOÁ (khỏi trung tâm thông báo).
       Chỉ là bản ghi hiển thị: dữ liệu gốc (announcements/reports/changelog)
       không bị xoá. Khi đã gắn hồ sơ, mốc này còn được lưu ở máy chủ. */
    var NOTIFY_DISMISS_KEY = 'bakhiNotifyDismissed.v1';
    var OFFLINE_MSG = 'Không kết nối được máy chủ. Dữ liệu học tập vẫn được lưu trên thiết bị này.';

    /* Chế độ chỉ nhận thông báo cho các trang môn học / bài học / studio:
       bật bằng data-bk-notify-only trên thẻ script bk-cloud.js.
       Không mở màn hình nhận diện, không đồng bộ tiến trình — chỉ chuông,
       thông báo realtime và trạng thái đã đọc lưu trên thiết bị. */
    var NOTIFY_ONLY = false;
    try {
        NOTIFY_ONLY = !!global.BK_NOTIFY_ONLY ||
            !!(D.querySelector && D.querySelector('script[data-bk-notify-only]'));
    } catch (e) { }

    /* What's New là tuỳ chọn: chỉ trang đánh dấu data-bk-whatsnew="1" mới
       được chèn khối cập nhật gần đây. Studio và Word & Paint chạy chế độ
       chỉ thông báo nên không bao giờ nhận khối này. */
    var WHATSNEW_OPT_IN = false;
    try {
        var selfScript = D.currentScript ||
            (D.querySelector && D.querySelector('script[src*="assets/bakhi/bk-cloud.js"]'));
        WHATSNEW_OPT_IN = !!(selfScript && selfScript.getAttribute &&
            selfScript.getAttribute('data-bk-whatsnew') === '1');
    } catch (e) { }

    /* What's New: số mục hiển thị mặc định và trạng thái mở rộng. */
    var WN_LIMIT = 10;
    var wnExpanded = false;

    var S = {
        sdk: null, client: null, booting: null, session: null, ready: false,
        configOk: false, error: null, fatal: null,
        student: null, bound: false,
        announcements: [], reads: {}, changelog: [], co: {}, lastSeenVersion: null,
        annLoading: false, annError: null, clLoading: false, clError: null,
        flags: {}, flagsLoaded: false, realtime: 'idle', maintenanceNode: null,
        reportNotes: [], reportNotesLoaded: false, reportNotesAt: 0,
        syncTimer: null, retrying: null, syncing: false, applyingRemote: false,
        lastSyncAt: 0, syncError: null, listeners: [], channel: null,
        studentTimer: null, studentBusy: false, lastStudentAt: 0, studentError: null,
        profileServerAt: 0, profilePulled: false, profileDirty: false, studentDisabled: false,
        chatUnread: 0, chatUnreadTimer: null, chatUnreadBusy: false,
        gate: null, bell: null, badge: null, changeBtn: null, panel: null, panelOpen: false,
        article: null, pollTimer: null, searchSeq: 0, publicLoaded: false, lastAnnFetch: 0,
        binding: false, fitTimer: null
    };

    function now() { return Date.now(); }
    /** Bỏ dấu, hạ chữ thường, gộp khoảng trắng — dùng để đối chiếu tên đã nhập. */
    function normName(value) {
        return String(value == null ? '' : value).toLowerCase()
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .replace(/đ/g, 'd').replace(/\s+/g, ' ').trim();
    }
    function el(tag, cls, text) {
        var e = D.createElement(tag);
        if (cls) e.className = cls;
        if (text != null) e.textContent = String(text);
        return e;
    }
    function toast(msg, type) {
        if (global.BK && global.BK.ui && global.BK.ui.toast) global.BK.ui.toast(msg, type);
        else console.log('[BKCloud]', msg);
    }
    function lsGet(key) {
        try { return JSON.parse(global.localStorage.getItem(key) || 'null'); } catch (e) { return null; }
    }
    function lsSet(key, value) {
        try { global.localStorage.setItem(key, JSON.stringify(value)); } catch (e) { }
    }
    function lsDel(key) {
        try { global.localStorage.removeItem(key); } catch (e) { }
    }
    /* Trạng thái đã đọc cho chế độ chỉ nhận thông báo (không có hồ sơ học sinh). */
    function localReads() {
        var map = lsGet(NOTIFY_READ_KEY);
        return map && typeof map === 'object' && !Array.isArray(map) ? map : {};
    }
    function saveLocalReads(map) {
        lsSet(NOTIFY_READ_KEY, map || {});
    }
    /* Thông báo đã xoá: bền vững trên thiết bị (không phải biến tạm), để tải
       lại trang thông báo đã xoá không tự hiện ra. */
    function localDismissed() {
        var map = lsGet(NOTIFY_DISMISS_KEY);
        return map && typeof map === 'object' && !Array.isArray(map) ? map : {};
    }
    function saveLocalDismissed(map) {
        lsSet(NOTIFY_DISMISS_KEY, map || {});
    }
    function fmtDate(iso) {
        if (!iso) return '';
        try {
            if (global.BK && global.BK.util && global.BK.util.fmtTime) return global.BK.util.fmtTime(iso);
        } catch (e) { }
        var d = new Date(iso);
        if (isNaN(d.getTime())) return '';
        return d.toLocaleString('vi-VN', {
            timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit',
            year: 'numeric', hour: '2-digit', minute: '2-digit'
        });
    }
    function relTime(iso) {
        var t = new Date(iso || 0).getTime();
        if (!t) return '';
        var diff = Math.floor((now() - t) / 1000);
        if (diff < 60) return 'vừa xong';
        if (diff < 3600) return Math.floor(diff / 60) + ' phút trước';
        if (diff < 86400) return Math.floor(diff / 3600) + ' giờ trước';
        if (diff < 604800) return Math.floor(diff / 86400) + ' ngày trước';
        return fmtDate(iso).split(' ')[0];
    }
    function emit(evt, payload) {
        S.listeners.slice().forEach(function (fn) {
            try { fn(evt, payload); } catch (e) { console.warn('[BKCloud] listener', e); }
        });
    }
    function basePath() {
        try { if (global.BK && global.BK.util && global.BK.util.basePath) return global.BK.util.basePath(); } catch (e) { }
        var s = D.currentScript || (D.querySelector && D.querySelector('script[src*="assets/bakhi/bk-cloud.js"]'));
        var src = (s && s.src) || '';
        var i = src.indexOf('/assets/bakhi/');
        return i >= 0 ? src.slice(0, i + 1) : './';
    }

    /* ---------------------------------------------------------------------
       Trạng thái đồng bộ: nhãn nhỏ trong header
       ------------------------------------------------------------------ */
    function setSyncState(kind, text) {
        S.syncState = { kind: kind, text: text };
        var node = D.getElementById('bkcSyncState');
        if (!node) return;
        node.textContent = text;
        node.className = 'bkc-sync-state is-' + kind;
    }

    /* ---------------------------------------------------------------------
       Bảng cảnh báo cấu hình
       ------------------------------------------------------------------ */
    function configWarning() {
        if (D.getElementById('bkcCfgWarn')) return;
        var bar = el('div', 'bkc-cfg-warn');
        bar.id = 'bkcCfgWarn';
        bar.setAttribute('role', 'status');
        var icon = el('i', 'fa-solid fa-triangle-exclamation');
        icon.setAttribute('aria-hidden', 'true');
        bar.appendChild(icon);
        var text = el('div', 'bkc-cfg-text');
        text.appendChild(el('b', null, 'Cấu hình Supabase chưa hoàn tất'));
        text.appendChild(el('span', null,
            'Mở assets/bakhi/bk-supabase.config.js và điền SUPABASE_URL + SUPABASE_PUBLISHABLE_KEY ' +
            '(KHU VỰC 1 và KHU VỰC 2). Website vẫn hoạt động ở chế độ local-first.'));
        bar.appendChild(text);
        var x = el('button', 'bkc-cfg-x', '×');
        x.type = 'button';
        x.setAttribute('aria-label', 'Đóng cảnh báo cấu hình');
        x.addEventListener('click', function () { bar.remove(); });
        bar.appendChild(x);
        (D.body || D.documentElement).appendChild(bar);
    }

    function fatalNotice(message) {
        if (D.getElementById('bkcFatal')) return;
        var box = el('div', 'bkc-fatal');
        box.id = 'bkcFatal';
        box.setAttribute('role', 'alert');
        box.appendChild(el('b', null, 'Chưa kết nối được Supabase'));
        box.appendChild(el('p', null, message));
        box.appendChild(el('p', 'bkc-fatal-hint',
            'Kiểm tra: đã chạy SQL migration, đã bật Anonymous Sign-ins, đã deploy Edge Functions. ' +
            'Xem docs/SUPABASE_SETUP.md.'));
        var x = el('button', 'bkc-cfg-x', '×');
        x.type = 'button';
        x.setAttribute('aria-label', 'Đóng thông báo');
        x.addEventListener('click', function () { box.remove(); });
        box.appendChild(x);
        (D.body || D.documentElement).appendChild(box);
    }

    /* ---------------------------------------------------------------------
       Supabase client (duy nhất)
       ------------------------------------------------------------------ */
    function ensureSdk() {
        if (global.supabase && global.supabase.createClient) return Promise.resolve();
        if (S.sdk) return S.sdk;
        S.sdk = new Promise(function (resolve, reject) {
            var script = D.createElement('script');
            script.src = CFG.sdkUrl || 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js';
            script.async = true;
            script.onload = function () {
                if (global.supabase && global.supabase.createClient) resolve();
                else reject(new Error('Thư viện Supabase tải về nhưng không khởi tạo được.'));
            };
            script.onerror = function () {
                S.sdk = null;
                reject(new Error('Không tải được thư viện Supabase (kiểm tra kết nối mạng).'));
            };
            (D.head || D.documentElement).appendChild(script);
        });
        return S.sdk;
    }

    function client() {
        if (S.client) return S.client;
        S.client = global.supabase.createClient(CFG.url, CFG.key, {
            auth: {
                persistSession: true,
                autoRefreshToken: true,
                detectSessionInUrl: false,
                storageKey: 'bakhi.auth.v1'
            },
            global: { headers: { 'x-client-info': 'bakhi-web/3.0.0' } }
        });
        return S.client;
    }

    function ensureSession() {
        return client().auth.getSession().then(function (res) {
            var session = res && res.data && res.data.session;
            if (session) return session;
            return client().auth.signInAnonymously().then(function (r) {
                if (r.error) throw new Error(r.error.message || 'Không tạo được phiên ẩn danh.');
                return r.data.session;
            });
        }).then(function (session) {
            if (!session) throw new Error('Không có phiên đăng nhập.');
            S.session = session;
            return session;
        });
    }

    function ensureReady() {
        if (S.ready) return Promise.resolve();
        if (S.booting) return S.booting;
        S.booting = ensureSdk()
            .then(ensureSession)
            .then(function () {
                S.ready = true;
                S.error = null;
                return true;
            })
            .catch(function (e) {
                S.booting = null;
                S.error = e;
                throw e;
            });
        return S.booting;
    }

    /** Gọi Edge Function với Authorization của phiên thiết bị. */
    function api(name, body, extraHeaders) {
        return ensureReady().then(function () {
            return client().auth.getSession();
        }).then(function (res) {
            var token = (res && res.data && res.data.session && res.data.session.access_token) || '';
            if (!token) throw new Error('Phiên đăng nhập đã hết hạn.');
            var headers = {
                'Content-Type': 'application/json',
                apikey: CFG.key,
                Authorization: 'Bearer ' + token
            };
            if (extraHeaders) {
                Object.keys(extraHeaders).forEach(function (k) { headers[k] = extraHeaders[k]; });
            }
            return global.fetch(CFG.url + '/functions/v1/' + name, {
                method: 'POST',
                headers: headers,
                body: JSON.stringify(body || {})
            });
        }).then(function (res) {
            return res.json().catch(function () { return {}; }).then(function (data) {
                if (!res.ok || (data && data.ok === false)) {
                    var err = new Error((data && data.error && data.error.message) || ('Lỗi máy chủ (' + res.status + ')'));
                    err.code = (data && data.error && data.error.code) || 'HTTP_' + res.status;
                    err.status = res.status;
                    err.data = data;
                    throw err;
                }
                return data;
            });
        });
    }

    /* ---------------------------------------------------------------------
       8.7.3 — Cache dùng chung cho nội dung CÔNG KHAI

       Thông báo, changelog và feature flags giống nhau với mọi người dùng và
       từng bị tải lại ở mỗi trang. Chúng đi qua BKCache.shared (L1 + L2) và
       được gộp request khi nhiều thành phần hỏi cùng lúc.

       KHÔNG đưa vào đây: trạng thái đã đọc, thông báo báo cáo, hồ sơ học sinh
       hay bất kỳ dữ liệu nào phụ thuộc tài khoản.
       ------------------------------------------------------------------ */
    function cachedRead(key, ttl, force, loader) {
        var cache = global.BKCache && global.BKCache.shared;
        if (!cache || typeof cache.wrap !== 'function') {
            /* Trang nạp thiếu bk-cache.js: hành vi giữ nguyên như trước 8.7.3. */
            return Promise.resolve().then(loader);
        }
        return cache.wrap(key, function () { return Promise.resolve().then(loader); }, {
            ttl: ttl,
            persist: true,
            tags: ['public-content'],
            force: !!force
        });
    }

    /* Khoá cache gắn với bản phát hành đang chạy: sau khi nâng cấp, changelog
       được đọc lại ngay thay vì chờ hết TTL (mục What's New phải thấy bản mới). */
    function cacheVersionSuffix() {
        var version = global.BAKHI_VERSION && global.BAKHI_VERSION.app;
        return version ? ':' + version : '';
    }

    /* ---------------------------------------------------------------------
       Nhận diện học sinh
       ------------------------------------------------------------------ */
    function cachedIdentity() { return lsGet(IDENTITY_KEY); }

    function setIdentity(student) {
        S.student = student ? {
            id: student.id,
            display_name: student.display_name,
            disambiguator: student.disambiguator || null,
            student_code: student.student_code || null
        } : null;
        S.bound = !!student;
        if (student) lsSet(IDENTITY_KEY, { studentId: student.id, displayName: student.display_name });
        else lsDel(IDENTITY_KEY);
        paintIdentityChip();
        emit('identity', S.student);
        /* Đổi học sinh tức thời cho mọi thành phần trong trang (avatar, menu,
           thành tích, Learning Center) mà không cần tải lại trang. */
        try {
            global.dispatchEvent(new global.CustomEvent('bk:identity', { detail: S.student }));
        } catch (e) { }
    }

    function paintIdentityChip() {
        var chip = D.getElementById('bkcIdentityChip');
        if (!chip) return;
        chip.textContent = '';
        if (!S.student) {
            chip.hidden = true;
            if (S.changeBtn) S.changeBtn.hidden = true;
            return;
        }
        chip.hidden = false;
        var icon = el('i', 'fa-solid fa-user-graduate');
        icon.setAttribute('aria-hidden', 'true');
        chip.appendChild(icon);
        chip.appendChild(el('span', 'bkc-chip-name', S.student.display_name));
        var roleLabel = (global.BKRoles && global.BKRoles.labelFor) ? global.BKRoles.labelFor(S.student.id) : '';
        if (roleLabel) {
            var role = el('span', 'bkc-chip-role', roleLabel);
            chip.appendChild(role);
        }
        chip.title = S.student.display_name + (roleLabel ? ' · ' + roleLabel : '');
        if (S.changeBtn) S.changeBtn.hidden = false;
    }

    if (global.BKRoles && global.BKRoles.onReady) global.BKRoles.onReady(paintIdentityChip);

    /* --------------------------- Màn hình nhập tên ---------------------- */
    /* 9.1.0 — Cô lập màn hình nhận diện khỏi phần còn lại của trang.

       Nâng z-index một mình là chưa đủ: menu tài khoản, chuông thông báo,
       panel và toast nằm ở stacking context riêng nên vẫn có thể lọt lên trên,
       còn trình đọc màn hình vẫn đọc được nội dung phía sau. Ở đây:
         · html.bkc-gate-open (bk-cloud.css) ẩn mọi con trực tiếp của <body>
           trừ chính gate
         · inert chặn tab/click vào nền
       Đây là lớp che THỊ GIÁC, không phải kiểm soát truy cập: quyền vẫn do
       Edge Function + RLS quyết định. */
    function gateIsolate(on, keep) {
        try { D.documentElement.classList.toggle('bkc-gate-open', !!on); } catch (e) { }
        if (!D.body || !D.body.children) return;
        var kids = D.body.children;
        for (var i = 0; i < kids.length; i++) {
            var node = kids[i];
            if (!node || !node.tagName) continue;
            if (keep && (node === keep || node.contains(keep))) continue;
            var tag = node.tagName;
            if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'LINK') continue;
            // Lớp con trỏ tuỳ biến không tương tác: đừng khoá nó bằng inert.
            if (node.classList && node.classList.contains('bk-cur')) continue;
            try {
                if (on) {
                    if ('inert' in node && !node.hasAttribute('inert')) {
                        node.setAttribute('inert', '');
                        node.setAttribute('data-bk-gate-inert', '1');
                    }
                } else if (node.hasAttribute('data-bk-gate-inert')) {
                    node.removeAttribute('inert');
                    node.removeAttribute('data-bk-gate-inert');
                }
            } catch (e) { }
        }
    }

    function buildGate() {
        if (S.gate) return S.gate;
        var wrap = el('div', 'bkc-gate');
        wrap.id = 'bkIdentityGate';
        wrap.setAttribute('role', 'dialog');
        wrap.setAttribute('aria-modal', 'true');
        wrap.setAttribute('aria-labelledby', 'bkcGateTitle');

        var card = el('div', 'bkc-gate-card');
        card.appendChild(el('div', 'bkc-gate-brand', 'BÁ KHÍ'));

        var h = el('h2', 'bkc-gate-title', 'CHÀO MỪNG BẠN ĐẾN VỚI BÁ KHÍ');
        h.id = 'bkcGateTitle';
        card.appendChild(h);
        card.appendChild(el('p', 'bkc-gate-sub', 'Vui lòng nhập họ và tên đầy đủ để tiếp tục.'));

        var field = el('div', 'bkc-field');
        var inputId = 'bkcNameInput';
        var label = el('label', 'bkc-label', 'Họ và tên');
        label.setAttribute('for', inputId);
        field.appendChild(label);

        var box = el('div', 'bkc-combo');
        var input = el('input', 'bkc-input');
        input.id = inputId;
        input.type = 'text';
        input.autocomplete = 'off';
        input.spellcheck = false;
        input.setAttribute('role', 'combobox');
        input.setAttribute('aria-autocomplete', 'list');
        input.setAttribute('aria-expanded', 'false');
        input.setAttribute('aria-controls', 'bkcSugList');
        input.placeholder = 'Ví dụ: Nguyễn Minh Anh';
        box.appendChild(input);

        var spin = el('span', 'bkc-spin');
        spin.hidden = true;
        box.appendChild(spin);

        var list = el('ul', 'bkc-sug');
        list.id = 'bkcSugList';
        list.setAttribute('role', 'listbox');
        list.hidden = true;
        /* Nằm trong .bkc-combo để danh sách bám sát ngay dưới ô nhập. */
        box.appendChild(list);
        field.appendChild(box);

        var msg = el('p', 'bkc-gate-msg');
        msg.id = 'bkcGateMsg';
        msg.setAttribute('role', 'status');
        field.appendChild(msg);
        card.appendChild(field);

        var confirm = el('button', 'bkc-btn bkc-btn-primary bkc-gate-confirm', 'Xác nhận');
        confirm.type = 'button';
        confirm.disabled = true;
        card.appendChild(confirm);

        var foot = el('p', 'bkc-gate-foot');
        foot.appendChild(el('span', null,
            'Danh sách học sinh do quản trị viên quản lý. Tên chỉ dùng để nhận diện, ' +
            'không phải mật khẩu — đừng chia sẻ tên của người khác.'));
        card.appendChild(foot);

        wrap.appendChild(card);
        (D.body || D.documentElement).appendChild(wrap);
        D.documentElement.classList.add('bkc-lock');

        S.gate = {
            wrap: wrap, card: card, input: input, list: list, msg: msg, confirm: confirm,
            spin: spin, selected: null, items: [], activeIndex: -1,
            codePanel: null, codeInput: null, codeMsg: null, codeSubmit: null, codeFor: null
        };
        bindGateEvents();
        gateIsolate(true, wrap);
        return S.gate;
    }

    function gateSetMsg(text, kind) {
        if (!S.gate) return;
        S.gate.msg.textContent = text || '';
        S.gate.msg.className = 'bkc-gate-msg' + (kind ? ' is-' + kind : '');
    }

    function gateSelect(item) {
        if (!S.gate) return;
        S.gate.selected = item;
        S.gate.input.value = item.display_name;
        S.gate.confirm.disabled = false;
        S.gate.list.hidden = true;
        S.gate.input.setAttribute('aria-expanded', 'false');
        S.gate.activeIndex = -1;
        gateSetMsg(item.disambiguator ? ('Hồ sơ: ' + item.disambiguator) : '', '');
    }

    function renderSuggestions(items, query) {
        var gate = S.gate;
        if (!gate) return;
        gate.items = items;
        gate.activeIndex = -1;
        gate.list.textContent = '';
        if (!items.length) {
            gate.list.hidden = true;
            gate.input.setAttribute('aria-expanded', 'false');
            if (gate.lockMsg) return;                /* giữ thông điệp lỗi đang hiện */
            if (query && query.trim().length >= 2) gateSetMsg('Không tìm thấy học sinh phù hợp.', 'warn');
            else gateSetMsg('', '');
            return;
        }
        items.forEach(function (item, index) {
            var li = el('li', 'bkc-sug-li');
            li.setAttribute('role', 'option');
            li.id = 'bkcSug' + index;
            li.setAttribute('aria-selected', 'false');
            var btn = el('button', 'bkc-sug-item');
            btn.type = 'button';
            btn.tabIndex = -1;
            btn.appendChild(highlightName(item.display_name, query));
            if (item.disambiguator) btn.appendChild(el('span', 'bkc-sug-tag', item.disambiguator));
            btn.addEventListener('mousedown', function (e) { e.preventDefault(); });
            /* Chọn ngay khi chạm/giữ chuột: trên điện thoại sự kiện click có thể
               bị huỷ khi danh sách vừa ẩn, khiến trước đây không chọn được tên. */
            btn.addEventListener('pointerdown', function (e) { e.preventDefault(); gateSelect(item); });
            btn.addEventListener('click', function () { gateSelect(item); });
            li.appendChild(btn);
            gate.list.appendChild(li);
        });
        gate.list.hidden = false;
        gate.input.setAttribute('aria-expanded', 'true');
        if (!gate.lockMsg) gateSetMsg('', '');
    }

    /** Highlight phần trùng khớp, bỏ qua dấu tiếng Việt. */
    function highlightName(display, query) {
        var host = el('span', 'bkc-sug-name');
        var q = String(query || '').toLowerCase()
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd')
            .replace(/\s+/g, ' ').trim();
        if (!q) { host.textContent = display; return host; }
        var norm = '', map = [];
        for (var i = 0; i < display.length; i++) {
            var n = display.charAt(i).normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
            for (var k = 0; k < n.length; k++) { norm += n.charAt(k); map.push(i); }
        }
        var marks = {};
        q.split(' ').filter(Boolean).forEach(function (token) {
            var from = 0, at;
            while ((at = norm.indexOf(token, from)) !== -1) {
                for (var m = at; m < at + token.length; m++) marks[map[m]] = true;
                from = at + token.length;
            }
        });
        var buffer = '', strong = false;
        function flush() {
            if (!buffer) return;
            if (strong) { var b = el('b', 'bkc-hl'); b.textContent = buffer; host.appendChild(b); }
            else host.appendChild(D.createTextNode(buffer));
            buffer = '';
        }
        for (var j = 0; j < display.length; j++) {
            var isMatch = !!marks[j];
            if (isMatch !== strong) { flush(); strong = isMatch; }
            buffer += display.charAt(j);
        }
        flush();
        return host;
    }

    function moveActive(delta) {
        var gate = S.gate;
        if (!gate || !gate.items.length) return;
        var count = gate.items.length;
        var next = gate.activeIndex + delta;
        if (next < 0) next = count - 1;
        if (next >= count) next = 0;
        gate.activeIndex = next;
        Array.prototype.forEach.call(gate.list.children, function (li, i) {
            li.setAttribute('aria-selected', i === next ? 'true' : 'false');
            li.classList.toggle('is-active', i === next);
        });
        var active = gate.list.children[next];
        if (active) {
            var btn = active.querySelector('button');
            if (btn) gate.input.setAttribute('aria-activedescendant', active.id);
            active.scrollIntoView({ block: 'nearest' });
        }
    }

    function bindGateEvents() {
        var gate = S.gate;
        var timer = null;

        gate.input.addEventListener('input', function () {
            var value = gate.input.value;
            if (gate.selected && normName(gate.selected.display_name) !== normName(value)) gate.selected = null;
            gate.confirm.disabled = normName(value).length < 2;
            gate.lockMsg = false;
            gateSetMsg('', '');
            clearTimeout(timer);
            if (value.trim().length < 2) {
                renderSuggestions([], '');
                return;
            }
            timer = setTimeout(function () { runSearch(value); }, 200);
        });

        gate.input.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowDown') {
                if (gate.list.hidden && gate.items.length) renderSuggestions(gate.items, gate.input.value);
                else moveActive(1);
                e.preventDefault();
            } else if (e.key === 'ArrowUp') {
                moveActive(-1);
                e.preventDefault();
            } else if (e.key === 'Escape') {
                gate.list.hidden = true;
                gate.input.setAttribute('aria-expanded', 'false');
            } else if (e.key === 'Enter') {
                e.preventDefault();
                if (gate.activeIndex >= 0 && gate.items[gate.activeIndex]) {
                    gateSelect(gate.items[gate.activeIndex]);
                }
                submitIdentity();
            }
        });

        gate.input.addEventListener('blur', function () {
            setTimeout(function () {
                if (!S.gate) return;
                var active = D.activeElement;
                if (S.gate.list.contains(active)) return;
                if (active === S.gate.input) return;
                S.gate.list.hidden = true;
                S.gate.input.setAttribute('aria-expanded', 'false');
            }, 260);
        });

        gate.confirm.addEventListener('click', submitIdentity);
    }

    function runSearch(value) {
        var gate = S.gate;
        if (!gate) return;
        var seq = ++S.searchSeq;
        if (gate.spin) gate.spin.hidden = false;
        api(CFG.functions.searchStudents, { q: value }).then(function (data) {
            if (seq !== S.searchSeq) return;
            gate.spin.hidden = true;
            renderSuggestions((data && data.students) || [], value);
        }).catch(function (err) {
            if (seq !== S.searchSeq) return;
            gate.spin.hidden = true;
            gateSetMsg(err.message || OFFLINE_MSG, 'error');
        });
    }

    /* --------------------- Xác nhận danh tính (làm lại) ------------------- */

    /* Bấm Xác nhận: nếu đã chọn đúng một gợi ý thì xác nhận hồ sơ đó, nếu không
       thì để máy chủ tự tra đúng họ tên đã nhập — gõ đúng tên là vào được. */
    function submitIdentity() {
        var gate = S.gate;
        if (!gate || S.binding) return;
        var typed = String(gate.input.value || '').replace(/\s+/g, ' ').trim();
        if (normName(typed).length < 2) {
            gateSetMsg('Hãy nhập đầy đủ họ và tên của bạn.', 'warn');
            try { gate.input.focus(); } catch (e) { }
            return;
        }
        if (gate.selected && normName(gate.selected.display_name) === normName(typed)) {
            bindIdentity(gate.selected);
            return;
        }
        resolveByName(typed);
    }

    /* Tra đúng họ tên ở máy chủ rồi gắn phiên — không cần chọn gợi ý. */
    function resolveByName(typed) {
        var gate = S.gate;
        if (!gate || S.binding) return;
        S.binding = true;
        gate.selected = null;
        S.searchSeq++;                      /* huỷ kết quả gợi ý đang bay về */
        if (gate.spin) gate.spin.hidden = false;
        gateSetMsg('Đang đối chiếu họ tên…', '');
        api(CFG.functions.bindSession, { display_name: typed }).then(function (data) {
            S.binding = false;
            if (gate.spin) gate.spin.hidden = true;
            handleBindSuccess(data);
        }).catch(function (err) {
            S.binding = false;
            if (gate.spin) gate.spin.hidden = true;
            handleBindError(err, typed);
        });
    }

    /* -------------------------- Mật mã đăng nhập ------------------------- */
    /* 7.8.0 — thay passkey WebAuthn bằng mật mã của chính hồ sơ.

       Máy chủ trả `code_required` khi hồ sơ đã đặt mật mã: màn hình nhận diện
       hiện thêm một khung nhập mật mã, xác nhận đúng thì mới gắn thiết bị.
       Cách này chạy được trên điện thoại, máy tính và trình duyệt nào cũng
       vậy — không phụ thuộc passkey lưu trong từng trình duyệt. */
    function showCodePanel(data) {
        var gate = S.gate;
        if (!gate) return;
        var student = (data && data.student) || {};
        var name = student.display_name || (gate.selected && gate.selected.display_name) || '';
        gate.codeFor = { student_id: student.id || '', display_name: name };
        gate.confirm.hidden = true;
        gate.input.disabled = true;
        gate.list.hidden = true;
        if (gate.spin) gate.spin.hidden = true;
        gateSetMsg('', '');

        if (gate.codePanel) {
            if (gate.codeName) gate.codeName.textContent = name || 'hồ sơ';
            gate.codeInput.value = '';
            try { gate.codeInput.focus(); } catch (e) { }
            return;
        }

        var panel = el('div', 'bkc-code-panel');
        panel.id = 'bkcCodePanel';
        panel.appendChild(el('p', 'bkc-code-title', 'Hồ sơ này có mật mã'));
        var sub = el('p', 'bkc-code-sub', 'Nhập mật mã của ');
        var who = el('b', null, name || 'hồ sơ');
        sub.appendChild(who);
        sub.appendChild(D.createTextNode(' để đăng nhập.'));
        panel.appendChild(sub);

        var field = el('div', 'bkc-field');
        var label = el('label', 'bkc-label', 'Mật mã');
        label.setAttribute('for', 'bkcCodeInput');
        field.appendChild(label);

        var row = el('div', 'bkc-code-row');
        var input = el('input', 'bkc-input');
        input.id = 'bkcCodeInput';
        input.type = 'password';
        input.autocomplete = 'current-password';
        input.maxLength = 32;
        input.placeholder = 'Nhập mật mã';
        input.setAttribute('aria-describedby', 'bkcCodeMsg');
        row.appendChild(input);

        var toggle = el('button', 'bkc-btn bkc-btn-ghost bkc-code-toggle', 'Hiện');
        toggle.type = 'button';
        toggle.setAttribute('aria-label', 'Hiện mật mã');
        toggle.addEventListener('click', function () {
            var show = input.type === 'password';
            input.type = show ? 'text' : 'password';
            toggle.textContent = show ? 'Ẩn' : 'Hiện';
            toggle.setAttribute('aria-label', show ? 'Ẩn mật mã' : 'Hiện mật mã');
            try { input.focus(); } catch (e) { }
        });
        row.appendChild(toggle);
        field.appendChild(row);

        var msg = el('p', 'bkc-gate-msg');
        msg.id = 'bkcCodeMsg';
        msg.setAttribute('role', 'status');
        field.appendChild(msg);
        panel.appendChild(field);

        var submit = el('button', 'bkc-btn bkc-btn-primary bkc-gate-confirm', 'Mở khoá');
        submit.type = 'button';
        submit.id = 'bkcCodeSubmit';
        submit.addEventListener('click', submitCode);
        panel.appendChild(submit);

        var back = el('button', 'bkc-code-back', 'Không phải bạn? Đổi tên');
        back.type = 'button';
        back.addEventListener('click', resetCodePanel);
        panel.appendChild(back);

        gate.card.appendChild(panel);
        gate.codePanel = panel;
        gate.codeName = who;
        gate.codeInput = input;
        gate.codeMsg = msg;
        gate.codeSubmit = submit;

        input.addEventListener('keydown', function (e) {
            if (e.key === 'Enter') { e.preventDefault(); submitCode(); }
        });
        setTimeout(function () { try { input.focus(); } catch (e) { } }, 40);
    }

    function codeSetMsg(text, kind) {
        var gate = S.gate;
        if (!gate || !gate.codeMsg) return;
        gate.codeMsg.textContent = text || '';
        gate.codeMsg.className = 'bkc-gate-msg' + (kind ? ' is-' + kind : '');
    }

    function resetCodePanel() {
        var gate = S.gate;
        if (!gate) return;
        if (gate.codePanel) gate.codePanel.remove();
        gate.codePanel = null;
        gate.codeMsg = null;
        gate.codeFor = null;
        gate.confirm.hidden = false;
        gate.confirm.disabled = normName(gate.input.value).length < 2;
        gate.input.disabled = false;
        gate.input.value = '';
        gate.selected = null;
        gateSetMsg('Nhập đúng họ tên rồi bấm Xác nhận — hoặc chọn trong danh sách gợi ý.', '');
        try { gate.input.focus(); } catch (e) { }
    }

    function submitCode() {
        var gate = S.gate;
        if (!gate || !gate.codeFor || S.binding) return;
        var code = String(gate.codeInput.value || '').trim();
        if (!code) {
            codeSetMsg('Hãy nhập mật mã của hồ sơ này.', 'warn');
            try { gate.codeInput.focus(); } catch (e) { }
            return;
        }
        S.binding = true;
        gate.codeSubmit.disabled = true;
        gate.codeInput.disabled = true;
        codeSetMsg('Đang kiểm tra mật mã…', '');
        api(CFG.functions.bindSession, {
            student_id: gate.codeFor.student_id,
            display_name: gate.codeFor.display_name,
            code: code
        }).then(function (data) {
            S.binding = false;
            if (!S.gate) return;
            S.gate.codeSubmit.disabled = false;
            S.gate.codeInput.disabled = false;
            if (data && data.code_required) {
                codeSetMsg('Máy chủ chưa xác nhận được mật mã. Hãy thử lại.', 'error');
                return;
            }
            handleBindSuccess(data);
        }).catch(function (err) {
            S.binding = false;
            if (!S.gate) return;
            S.gate.codeSubmit.disabled = false;
            S.gate.codeInput.disabled = false;
            var kind = err && err.code;
            if (kind === 'WRONG_CODE') {
                S.gate.codeInput.value = '';
                codeSetMsg((err && err.message) || 'Mật mã không đúng.', 'error');
                try { S.gate.codeInput.focus(); } catch (e) { }
                return;
            }
            if (kind === 'CODE_LOCKED' || kind === 'TOO_MANY_ATTEMPTS') {
                codeSetMsg((err && err.message) || 'Bạn thử quá nhiều lần. Chờ vài phút rồi thử lại.', 'error');
                return;
            }
            if (kind === 'INACTIVE' || kind === 'NAME_NOT_FOUND' || kind === 'NEEDS_REVIEW' ||
                kind === 'NAME_MISMATCH' || kind === 'AMBIGUOUS') {
                var typed = S.gate.codeFor ? S.gate.codeFor.display_name : '';
                resetCodePanel();
                handleBindError(err, typed);
                return;
            }
            codeSetMsg((err && err.message) || 'Không kiểm tra được mật mã. Thử lại sau.', 'error');
        });
    }

    function handleBindSuccess(data) {
        var gate = S.gate;
        if (data && data.code_required) {
            showCodePanel(data);
            return;
        }
        if (gate) { if (gate.spin) gate.spin.hidden = true; gateSetMsg('', ''); }
        if (!data || !data.bound) {
            gateSetMsg('Máy chủ không xác nhận được danh tính. Thử lại.', 'error');
            return;
        }
        applyBinding(data);
        closeGate();
        toast('Xin chào ' + data.student.display_name + '!', 'success');
    }

    function handleBindError(err, typed) {
        var gate = S.gate;
        if (!gate) return;
        var code = err && err.code;
        var detail = (err && err.data && err.data.error) || {};
        if (code === 'AMBIGUOUS' && Array.isArray(detail.candidates) && detail.candidates.length) {
            gateSetMsg('Có nhiều hồ sơ cùng họ tên — hãy chọn đúng hồ sơ của bạn.', 'warn');
            showCandidates(detail.candidates);
            return;
        }
        if (code === 'NAME_NOT_FOUND') {
            gate.lockMsg = true;
            gateSetMsg('Không có ai tên "' + typed + '". Kiểm tra lại họ tên hoặc chọn trong danh sách gợi ý.', 'error');
            runSearch(typed);
            return;
        }
        if (code === 'NEEDS_REVIEW') {
            gateSetMsg('Hồ sơ này đang chờ quản trị viên phân biệt trùng họ tên. Hãy báo quản trị viên.', 'error');
            return;
        }
        if (code === 'TOO_MANY_BINDS') {
            gateSetMsg('Bạn đã thử quá nhiều lần. Chờ vài phút rồi bấm Xác nhận lại.', 'error');
            return;
        }
        if (code === 'INACTIVE') {
            gateSetMsg('Hồ sơ này đã bị vô hiệu hoá. Hãy liên hệ quản trị viên.', 'error');
            return;
        }
        if (code === 'NAME_MISMATCH') {
            gateSetMsg('Tên không khớp hồ sơ. Hãy nhập lại đúng họ tên.', 'error');
            return;
        }
        gateSetMsg((err && err.message) || 'Không xác nhận được danh tính. Thử lại sau.', 'error');
    }

    /* Nhiều hồ sơ trùng họ tên: bắt buộc chọn đúng một hồ sơ. */
    function showCandidates(list) {
        var gate = S.gate;
        var box = el('div', 'bkc-candidates');
        box.appendChild(el('p', 'bkc-confirm-label', 'Chọn hồ sơ của bạn:'));
        var mod = null;
        list.forEach(function (item) {
            var btn = el('button', 'bkc-candidate');
            btn.type = 'button';
            btn.appendChild(el('span', 'bkc-candidate-name', item.display_name));
            if (item.disambiguator) btn.appendChild(el('span', 'bkc-sug-tag', item.disambiguator));
            btn.addEventListener('click', function () {
                if (mod && mod.close) mod.close();
                if (S.gate) { S.gate.input.value = item.display_name; S.gate.selected = item; }
                bindIdentity(item);
            });
            box.appendChild(btn);
        });
        if (global.BK && global.BK.ui && global.BK.ui.modal) {
            mod = global.BK.ui.modal({
                title: 'NHIỀU HỒ SƠ TRÙNG HỌ TÊN',
                body: box,
                actions: [{ label: 'Đóng', variant: 'ghost', onClick: function (close) { close(); } }]
            });
        }
        if (!mod && gate) {
            var old = gate.wrap.querySelector('.bkc-candidates');
            if (old) old.remove();
            box.className = 'bkc-candidates bkc-candidates-inline';
            var card = gate.wrap.querySelector('.bkc-gate-card');
            if (card) card.appendChild(box);
        }
    }

    function bindIdentity(item) {
        var gate = S.gate;
        if (S.binding) return;
        S.binding = true;
        if (gate) { if (gate.spin) gate.spin.hidden = false; gateSetMsg('Đang xác nhận…', ''); }
        api(CFG.functions.bindSession, {
            student_id: item.id,
            display_name: item.display_name
        }).then(function (data) {
            S.binding = false;
            if (gate && gate.spin) gate.spin.hidden = true;
            handleBindSuccess(data);
        }).catch(function (err) {
            S.binding = false;
            if (gate && gate.spin) gate.spin.hidden = true;
            handleBindError(err, item.display_name);
        });
    }

    function applyBinding(data) {
        var student = data.student;
        var remote = data.progress || {};
        var hasRemote = Object.keys(remote).some(function (k) {
            var v = remote[k];
            return v && (!Array.isArray(v) || v.length) && (typeof v !== 'object' || Object.keys(v).length);
        });
        if (hasRemote) backupLocal();
        /* Mỗi lần gắn/đổi học sinh đều kéo hồ sơ Supabase trước. */
        S.profilePulled = false;
        S.profileDirty = false;
        S.profileServerAt = 0;
        setIdentity(student);
        mountIdentityUi();
        loadAnnouncements(true);
        loadChangelog();
        S.publicLoaded = true;
        if (hasRemote) {
            S.applyingRemote = true;
            try { if (global.BK && BK.cloud && BK.cloud.merge) BK.cloud.merge(remote); } catch (e) { console.warn(e); }
            S.applyingRemote = false;
        }
        var remoteSync = Object.keys(data.updated || {}).map(function (k) { return data.updated[k]; }).sort().pop();
        S.lastSyncAt = remoteSync ? new Date(remoteSync).getTime() : 0;
        setSyncState('ok', 'Đã đồng bộ');
        emit('bound', student);
    }

    function backupLocal() {
        try {
            var raw = global.localStorage.getItem('bakhiLearn.v1');
            if (!raw) return;
            global.localStorage.setItem('bakhiLearn.preBind.' + now(), raw.slice(0, 400000));
        } catch (e) { }
    }

    function openGate() {
        ensureReady().then(function () {
            var gate = buildGate();
            gate.wrap.hidden = false;
            D.documentElement.classList.add('bkc-lock');
            if (gate.codePanel) { gate.codePanel.remove(); gate.codePanel = null; }
            gate.codeMsg = null;
            gate.codeFor = null;
            gate.input.disabled = false;
            gate.confirm.hidden = false;
            gate.input.value = '';
            gate.selected = null;
            gate.confirm.disabled = true;
            gate.items = [];
            gate.list.hidden = true;
            gateSetMsg('Nhập đúng họ tên rồi bấm Xác nhận — hoặc chọn trong danh sách gợi ý.', '');
            setTimeout(function () { try { gate.input.focus(); } catch (e) { } }, 40);
        }).catch(function (err) {
            buildFatalGate(err);
        });
    }

    function buildFatalGate(err) {
        var wrap = el('div', 'bkc-gate');
        wrap.id = 'bkIdentityGate';
        wrap.setAttribute('role', 'alertdialog');
        var card = el('div', 'bkc-gate-card');
        card.appendChild(el('div', 'bkc-gate-brand', 'BÁ KHÍ'));
        card.appendChild(el('h2', 'bkc-gate-title', 'Chưa kết nối được máy chủ'));
        card.appendChild(el('p', 'bkc-gate-sub', err.message || OFFLINE_MSG));
        card.appendChild(el('p', 'bkc-gate-foot',
            'Website cần Supabase để nhận diện học sinh. Xem docs/SUPABASE_SETUP.md để hoàn tất cấu hình.'));
        var retry = el('button', 'bkc-btn bkc-btn-primary', 'Thử lại');
        retry.type = 'button';
        retry.addEventListener('click', function () {
            wrap.remove();
            gateIsolate(false);
            S.booting = null; S.ready = false;
            boot();
        });
        card.appendChild(retry);
        wrap.appendChild(card);
        (D.body || D.documentElement).appendChild(wrap);
        gateIsolate(true, wrap);
    }

    function closeGate() {
        if (S.gate) S.gate.wrap.remove();
        S.gate = null;
        D.documentElement.classList.remove('bkc-lock');
        gateIsolate(false);
    }

    /* ------------------------- Đổi / thoát học sinh --------------------- */
    function changeStudent() {
        var body = el('div');
        body.appendChild(el('p', 'bkc-muted',
            S.student ? ('Bạn đang học với tên ' + S.student.display_name + '.') : 'Chưa chọn học sinh.'));
        body.appendChild(el('p', 'bkc-muted',
            'Khi đổi học sinh, tiến trình trên máy chủ của người trước vẫn được giữ nguyên. ' +
            'Hãy chắc chắn bạn chọn đúng tên của mình.'));
        global.BK.ui.modal({
            title: 'Đổi học sinh',
            body: body,
            actions: [
                { label: 'Huỷ', variant: 'ghost', onClick: function (c) { c(); } },
                {
                    label: 'Đổi học sinh', variant: 'primary', onClick: function (c) {
                        c();
                        api(CFG.functions.bindSession, { unbind: true }).then(function () {
                            setIdentity(null);
                            closeGate();
                            openGate();
                        }).catch(function (err) {
                            toast(err.message || 'Không thoát được phiên học sinh.', 'error');
                        });
                    }
                }
            ]
        });
    }

    function mountIdentityUi() {
        if (!S.bound) return;
        var host = D.querySelector('#hamburgerDropdown .space-y-1\\.5');
        if (host && !D.getElementById('bkcChangeStudentBtn')) {
            var btn = el('button', 'bkc-menu-btn');
            btn.id = 'bkcChangeStudentBtn';
            btn.type = 'button';
            var icon = el('i', 'fa-solid fa-user-pen');
            icon.setAttribute('aria-hidden', 'true');
            btn.appendChild(icon);
            btn.appendChild(el('span', null, 'Đổi học sinh'));
            btn.addEventListener('click', function () {
                var dd = D.getElementById('hamburgerDropdown');
                if (dd) dd.classList.add('hidden');
                changeStudent();
            });
            host.appendChild(btn);
        }
        paintIdentityChip();
    }

    /* ---------------------------------------------------------------------
       Trạng thái đã đọc + thông báo
       ------------------------------------------------------------------ */
    /* Trả về { reads, dismissed } cho chuông thông báo.
       `dismissed_at` là cột của 8.5.5; nếu máy chủ chưa chạy migration thì
       tự lùi về bộ cột cũ để chuông vẫn hoạt động (không vỡ toàn bộ panel). */
    function readAnnouncementState() {
        var local = { reads: localReads(), dismissed: localDismissed() };
        if (NOTIFY_ONLY) return Promise.resolve(local);
        if (!S.bound || !S.student) return Promise.resolve(local);
        function query(cols) {
            return client().from('announcement_reads')
                .select(cols)
                .eq('student_id', S.student.id);
        }
        return query('announcement_id, read_at, dismissed_at').then(function (res) {
            if (res.error) throw res.error;
            return res;
        }).catch(function () {
            return query('announcement_id, read_at');
        }).then(function (res) {
            var reads = {};
            var dismissed = localDismissed();
            (res.data || []).forEach(function (r) {
                reads[r.announcement_id] = r.read_at;
                if (r.dismissed_at) dismissed[r.announcement_id] = r.dismissed_at;
            });
            /*
             * Trang bài học chỉ có chế độ thông báo nên lưu trạng thái đã đọc
             * trong localStorage. Khi quay lại trang chủ, hợp nhất các mốc đó
             * vào bản Supabase thay vì làm thông báo "chưa đọc" trở lại.
             */
            var localOnly = [];
            Object.keys(local.reads).forEach(function (id) {
                if (!reads[id]) { reads[id] = local.reads[id]; localOnly.push(id); }
            });
            S.localOnlyReads = localOnly;
            return { reads: reads, dismissed: dismissed };
        });
    }

    function loadAnnouncements(force) {
        if (!S.ready) return Promise.resolve([]);
        var stamp = now();
        if (!force && S.announcements.length && stamp - S.lastAnnFetch < 5000) {
            return Promise.resolve(S.announcements);
        }
        S.lastAnnFetch = stamp;
        S.annLoading = true;
        S.annError = null;
        if (S.panelOpen) renderPanel();
        return cachedRead('announcements:v1', 60000, force, function () {
            return client().from('announcements')
                .select('id, title, content, type, priority, published_at, changelog_version')
                .eq('is_published', true)
                .order('published_at', { ascending: false })
                .limit(50)
                .then(function (res) {
                    if (res.error) throw res.error;
                    return res.data || [];
                });
        }).then(function (rows) {
            S.allAnnouncements = rows || [];
            return readAnnouncementState().catch(function () {
                return { reads: {}, dismissed: localDismissed() };
            });
        }).then(function (state) {
                state = state || {};
                S.reads = state.reads || {};
                S.dismissed = state.dismissed || localDismissed();
                saveLocalReads(S.reads);
                saveLocalDismissed(S.dismissed);
                /* Thông báo đã xoá không được quay lại sau khi tải trang. */
                S.announcements = (S.allAnnouncements || []).filter(function (a) {
                    return !S.dismissed[a.id];
                });
                var pending = (S.localOnlyReads || []).filter(function (id) {
                    return S.announcements.some(function (a) { return a.id === id; });
                });
                S.localOnlyReads = [];
                if (S.bound && pending.length) {
                    var pendingRows = pending.map(function (id) {
                        return { student_id: S.student.id, announcement_id: id, read_at: S.reads[id] };
                    });
                    client().from('announcement_reads')
                        .upsert(pendingRows, { onConflict: 'student_id,announcement_id' })
                        .then(function (res) {
                            if (res.error) console.warn('[BKCloud] push reads', res.error.message);
                        });
                }
                S.annLoading = false;
                paintBell();
                if (S.panelOpen) renderPanel();
                emit('announcements', S.announcements);
                /* Phản hồi báo cáo nằm chung Trung tâm thông báo. */
                loadReportNotes();
                return S.announcements;
            }).catch(function (err) {
                S.annLoading = false;
                S.annError = err && err.message ? err.message : 'Không tải được thông báo.';
                console.warn('[BKCloud] announcements', err);
                if (S.panelOpen) renderPanel();
                return [];
            });
    }

    function unreadCount() {
        return S.announcements.filter(function (a) { return !S.reads[a.id]; }).length +
            S.reportNotes.filter(function (n) { return !n.read_at; }).length;
    }

    /* ------------------------------------------------------------------
       v8.0.0 — Thông báo riêng của Report Issue trong CÙNG Trung tâm thông báo.
       Chỉ đọc thông báo thuộc chính học sinh đang gắn (RLS + máy chủ).
       ------------------------------------------------------------------ */
    function loadReportNotes(force) {
        /* Trang chỉ nhận thông báo vẫn có thể hiển thị phản hồi báo cáo: hồ sơ
           học sinh lấy từ bản lưu thiết bị, còn RLS vẫn chỉ mở đúng hàng của mình. */
        var ident = S.student || cachedIdentity();
        if (!S.ready || !ident) return Promise.resolve([]);
        if (!force && S.reportNotesLoaded && now() - S.reportNotesAt < 5000) {
            return Promise.resolve(S.reportNotes);
        }
        S.reportNotesAt = now();
        var goneIds = S.dismissed || localDismissed();
        return client().from('report_notifications')
            .select('id, student_id, report_id, kind, title, body, read_at, dismissed_at, created_at')
            .order('created_at', { ascending: false })
            .limit(20)
            .then(function (res) {
                if (res.error) throw res.error;
                S.reportNotes = (res.data || []).filter(function (n) {
                    if (n.dismissed_at || goneIds[n.id]) return false;
                    return !ident || !n.student_id || String(n.student_id) === String(ident.id);
                });
                S.reportNotesLoaded = true;
                if (S.panelOpen) renderPanel();
                paintBell();
                /* Cho cửa sổ Report Issue biết có phản hồi mới để cập nhật chấm
                   đỏ và danh sách đang mở mà không cần tải lại trang. */
                try {
                    global.dispatchEvent(new global.CustomEvent('bk:report-notes', {
                        detail: { total: S.reportNotes.length }
                    }));
                } catch (e) { }
                return S.reportNotes;
            }).catch(function (err) {
                /* Bảng chưa được tạo (chưa chạy migration) → bỏ qua, không phá chuông. */
                console.warn('[BKCloud] report notifications', err && err.message);
                S.reportNotes = [];
                return [];
            });
    }

    function openReportNotification(note) {
        if (!note) return;
        markReportNoteRead(note.id);
        closePanel();
        if (global.BKReport && typeof global.BKReport.openReport === 'function') {
            global.BKReport.openReport(note.report_id);
        } else {
            toast('Mở mục Báo cáo của tôi để xem phản hồi.', 'info');
        }
    }

    function markReportNoteRead(id) {
        var note = S.reportNotes.filter(function (n) { return n.id === id; })[0];
        if (note) note.read_at = new Date().toISOString();
        paintBell();
        if (S.panelOpen) renderPanel();
        api(CFG.functions.report, { action: 'notifications.read', notification_id: id })
            .catch(function () { });
    }

    function markAllReportNotesRead() {
        var unread = S.reportNotes.filter(function (n) { return !n.read_at; });
        if (!unread.length) return Promise.resolve();
        var stamp = new Date().toISOString();
        unread.forEach(function (n) { n.read_at = stamp; });
        paintBell();
        return api(CFG.functions.report, { action: 'notifications.read' }).catch(function () { });
    }

    /* ------------------------------------------------------------------
       Xoá thông báo khỏi trung tâm (8.5.5, cập nhật 8.5.6)
       Chỉ xoá BẢN HIỂN THỊ của người học, không xoá dữ liệu gốc:
         · thông báo cập nhật / bảo trì / chung (kể cả cập nhật phiên bản)
           → announcement_reads.dismissed_at (ghi máy chủ trước)
         · mục nhóm “Cập nhật phiên bản” → mốc changelog:<id> trên thiết bị
         · phản hồi báo cáo → KHÔNG dùng nút xoá thông thường (cơ chế báo cáo)
         · thông báo quản trị phiên → KHÔNG xoá được
       ------------------------------------------------------------------ */
    /* 8.5.6 — Phân loại bằng DỮ LIỆU, không so sánh nội dung văn bản:
       · Thông báo quản trị phiên (session/admin) → KHÔNG có nút xoá.
       · Phản hồi báo cáo (report_notifications) → quản lý theo cơ chế báo cáo
         hiện có, không bị nút xoá thông thường hay xoá hàng loạt can thiệp.
       · Mọi thông báo còn lại (cập nhật phiên bản, cập nhật tính năng, bảo trì,
         hệ thống, chung) → xoá được. */
    function isSessionNotice(a) {
        return !!a && (a.type === 'session' || a.admin_session === true ||
            a.notice_kind === 'admin_session' || a.category === 'admin_session');
    }

    function canDismissAnnouncement(a) {
        return !!a && !isSessionNotice(a);
    }

    /* Mục trong nhóm “Cập nhật phiên bản” (bảng changelog) cũng xoá được.
       S.changelog vẫn giữ dữ liệu cho khối What's New; chỉ trung tâm thông báo
       ẩn mục đã xoá. */
    function canDismissChangelog(entry) {
        if (!entry || !entry.id) return false;
        var gone = S.dismissed || localDismissed();
        return !gone[changelogKey(entry.id)];
    }

    function changelogKey(id) { return 'changelog:' + id; }

    function rememberDismissed(id) {
        if (!id) return;
        S.dismissed = S.dismissed || localDismissed();
        S.dismissed[id] = new Date().toISOString();
        saveLocalDismissed(S.dismissed);
    }

    function dismissibleCount() {
        return S.announcements.filter(canDismissAnnouncement).length +
            S.changelog.filter(canDismissChangelog).length;
    }

    function dropAnnouncement(id) {
        S.announcements = S.announcements.filter(function (x) { return x.id !== id; });
        if (S.allAnnouncements) {
            S.allAnnouncements = S.allAnnouncements.filter(function (x) { return x.id !== id; });
        }
        paintBell();
        /* Vẽ lại cả khi panel đang ẩn để DOM không giữ lại thông báo đã xoá. */
        if (S.list) renderPanel();
    }

    /* Xoá một thông báo: GHI MÁY CHỦ TRƯỚC rồi mới bỏ khỏi giao diện. Nếu ghi
       lỗi, thông báo được giữ lại và người học có thể bấm xoá lại. */
    function dismissAnnouncement(a) {
        if (!canDismissAnnouncement(a)) return Promise.resolve(false);
        if (!S.bound || !S.student) {
            rememberDismissed(a.id);
            dropAnnouncement(a.id);
            toast('Đã xoá thông báo', 'success');
            return Promise.resolve(true);
        }
        var stamp = new Date().toISOString();
        return client().from('announcement_reads').upsert({
            student_id: S.student.id,
            announcement_id: a.id,
            read_at: S.reads[a.id] || stamp,
            dismissed_at: stamp
        }, { onConflict: 'student_id,announcement_id' }).then(function (res) {
            if (res.error) throw res.error;
            rememberDismissed(a.id);
            dropAnnouncement(a.id);
            toast('Đã xoá thông báo', 'success');
            return true;
        }).catch(function (err) {
            console.warn('[BKCloud] dismiss', err && err.message);
            /* Giữ nguyên thông báo để người học thử lại. */
            if (S.list) renderPanel();
            toast('Không xoá được thông báo. Hãy kiểm tra kết nối và thử lại.', 'error');
            return false;
        });
    }

    /* Mục cập nhật phiên bản không có bảng trạng thái riêng: lưu mốc xoá trên
       thiết bị và đồng bộ tức thời sang các trang/tab khác của cùng trình duyệt. */
    function dismissChangelog(entry) {
        if (!canDismissChangelog(entry)) return Promise.resolve(false);
        rememberDismissed(changelogKey(entry.id));
        paintBell();
        if (S.list) renderPanel();
        toast('Đã xoá thông báo', 'success');
        return Promise.resolve(true);
    }

    function dismissAll() {
        var anns = S.announcements.filter(canDismissAnnouncement);
        var entries = S.changelog.filter(canDismissChangelog);
        if (!anns.length && !entries.length) {
            toast('Không còn thông báo nào để xoá.', 'info');
            return;
        }
        confirmDismissAll(anns.length + entries.length, function () {
            var stamp = new Date().toISOString();
            var rows = anns.map(function (a) {
                return {
                    student_id: S.student ? S.student.id : null,
                    announcement_id: a.id,
                    read_at: S.reads[a.id] || stamp,
                    dismissed_at: stamp
                };
            });
            var write = (S.bound && S.student && rows.length)
                ? client().from('announcement_reads')
                    .upsert(rows, { onConflict: 'student_id,announcement_id' })
                    .then(function (res) { if (res.error) throw res.error; })
                : Promise.resolve();
            write.then(function () {
                anns.forEach(function (a) { rememberDismissed(a.id); });
                entries.forEach(function (c) { rememberDismissed(changelogKey(c.id)); });
                S.announcements = S.announcements.filter(function (a) { return !canDismissAnnouncement(a); });
                if (S.allAnnouncements) {
                    S.allAnnouncements = S.allAnnouncements.filter(function (a) { return !canDismissAnnouncement(a); });
                }
                paintBell();
                renderPanel();
                toast('Đã xoá ' + (anns.length + entries.length) + ' thông báo', 'success');
            }).catch(function (err) {
                console.warn('[BKCloud] dismiss all', err && err.message);
                /* Không xoá gì khi máy chủ chưa ghi được → không mất trạng thái. */
                if (S.list) renderPanel();
                toast('Không xoá được thông báo. Hãy kiểm tra kết nối và thử lại.', 'error');
            });
        });
    }

    /* Đồng bộ giữa nhiều tab: tab này xoá → mọi tab đang mở cập nhật ngay. */
    if (!S.dismissBound) {
        S.dismissBound = true;
        global.addEventListener('storage', function (e) {
            if (!e || e.key !== NOTIFY_DISMISS_KEY) return;
            var map = localDismissed();
            S.dismissed = map;
            if (S.allAnnouncements) {
                S.announcements = (S.allAnnouncements || []).filter(function (a) { return !map[a.id]; });
            }
            if (S.reportNotes.length) {
                S.reportNotes = S.reportNotes.filter(function (n) { return !map[n.id]; });
            }
            paintBell();
            if (S.list) renderPanel();
        });
        /* Đã đọc ở tab khác → tab này cập nhật ngay, không cần tải lại. */
        global.addEventListener('storage', function (e) {
            if (!e || e.key !== NOTIFY_READ_KEY) return;
            S.reads = localReads();
            paintBell();
            if (S.list) renderPanel();
        });
    }

    /* Hộp xác nhận dùng chung .bkc-modal/.bkc-sheet (đã có Dark Theme). */
    function confirmDismissAll(count, onYes) {
        var wrap = el('div', 'bkc-modal bkc-dark');
        wrap.setAttribute('role', 'dialog');
        wrap.setAttribute('aria-modal', 'true');
        wrap.setAttribute('aria-label', 'Xoá tất cả thông báo có thể xoá');
        var sheet = el('div', 'bkc-sheet bkc-dark');
        var head = el('div', 'bkc-sheet-head');
        head.appendChild(el('h2', 'bkc-sheet-title', 'Xoá tất cả thông báo?'));
        var x = el('button', 'bkc-x', '×');
        x.type = 'button';
        x.setAttribute('aria-label', 'Đóng hộp xác nhận');
        head.appendChild(x);
        sheet.appendChild(head);

        var body = el('div', 'bkc-sheet-body');
        body.appendChild(el('p', null,
            'Sẽ xoá ' + count + ' thông báo khỏi trung tâm thông báo của bạn: cập nhật phiên bản, ' +
            'cập nhật tính năng, bảo trì và thông báo chung.'));
        body.appendChild(el('p', 'bkc-muted',
            'Phản hồi báo cáo và thông báo quản trị phiên được quản lý theo cơ chế riêng. ' +
            'Dữ liệu gốc (báo cáo, thông báo của quản trị viên) không bị xoá.'));
        sheet.appendChild(body);

        var foot = el('div', 'bkc-sheet-foot');
        var cancel = el('button', 'bkc-btn bkc-btn-ghost', 'Huỷ');
        cancel.type = 'button';
        var ok = el('button', 'bkc-btn bkc-btn-danger', 'Xoá ' + count + ' thông báo');
        ok.type = 'button';
        foot.appendChild(cancel);
        foot.appendChild(ok);
        sheet.appendChild(foot);
        wrap.appendChild(sheet);

        var close = function () {
            wrap.remove();
            D.removeEventListener('keydown', onKey);
        };
        var onKey = function (e) { if (e.key === 'Escape') { e.preventDefault(); close(); } };
        x.addEventListener('click', close);
        cancel.addEventListener('click', close);
        ok.addEventListener('click', function () { close(); onYes(); });
        wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });
        (D.body || D.documentElement).appendChild(wrap);
        D.addEventListener('keydown', onKey);
        ok.focus();
    }

    function typeLabel(type) {
        return {
            general: 'Chung', announcement: 'Thông báo', update: 'Cập nhật',
            important: 'Quan trọng', maintenance: 'Bảo trì'
        }[type] || 'Chung';
    }
    function priorityLabel(p) {
        return { low: 'Thấp', normal: 'Bình thường', high: 'Cao', critical: 'Khẩn' }[p] || 'Bình thường';
    }

    function buildBell() {
        if (S.bell) return;
        var bell = el('button', 'bkc-bell');
        bell.type = 'button';
        bell.id = 'bkcBell';
        bell.setAttribute('aria-haspopup', 'dialog');
        bell.setAttribute('aria-expanded', 'false');
        bell.setAttribute('aria-label', 'Trung tâm thông báo');
        bell.title = 'Trung tâm thông báo';
        bell.innerHTML = '<i class="fa-solid fa-bell" aria-hidden="true"></i>';
        var badge = el('span', 'bkc-badge', '0');
        badge.hidden = true;
        badge.setAttribute('aria-hidden', 'true');
        bell.appendChild(badge);
        bell.addEventListener('click', function (e) { e.stopPropagation(); togglePanel(); });

        var chip = el('button', 'bkc-identity-chip');
        chip.type = 'button';
        chip.id = 'bkcIdentityChip';
        chip.title = 'Học sinh đang đăng nhập';
        chip.hidden = true;
        chip.addEventListener('click', changeStudent);

        var changeBtn = el('button', 'bkc-bell bkc-change-btn');
        changeBtn.type = 'button';
        changeBtn.id = 'bkcChangeStudentIcon';
        changeBtn.setAttribute('aria-label', 'Đổi học sinh');
        changeBtn.title = 'Đổi học sinh';
        changeBtn.hidden = true;
        changeBtn.innerHTML = '<i class="fa-solid fa-arrows-rotate" aria-hidden="true"></i>';
        changeBtn.addEventListener('click', changeStudent);

        var anchor = D.querySelector('button[onclick*="openReadmeModal"]');
        var host = anchor && anchor.parentNode;
        if (NOTIFY_ONLY) {
            /* Trang môn học/bài học/studio: chuông nổi góc phải dưới, không
               chen vào header riêng của từng trang. */
            bell.classList.add('bkc-bell-float');
            (D.body || D.documentElement).appendChild(bell);
        } else if (host) {
            host.insertBefore(chip, anchor);
            host.insertBefore(changeBtn, anchor);
            host.insertBefore(bell, anchor);
        } else {
            var header = D.querySelector('header');
            var target = header ? (header.lastElementChild || header) : (D.body || D.documentElement);
            bell.classList.add('bkc-bell-float');
            if (!header) (D.body || D.documentElement).appendChild(bell);
            else target.appendChild(bell);
        }
        S.bell = bell;
        S.badge = badge;
        S.changeBtn = changeBtn;

        /* Chỉ giữ MỘT chuông: gỡ chuông CHANGELOG.md cũ (bk-notify) để không hiện 2 mục thông báo. */
        var legacyBell = D.querySelector('.bknt-bell');
        if (legacyBell && legacyBell.parentNode) legacyBell.parentNode.removeChild(legacyBell);
        var legacyPanel = D.getElementById('bkntPanel');
        if (legacyPanel) legacyPanel.remove();
    }

    function paintBell() {
        if (!S.badge) return;
        var n = (S.bound || NOTIFY_ONLY) ? unreadCount() : 0;
        S.badge.hidden = n === 0;
        S.badge.textContent = n > 99 ? '99+' : String(n);
        if (S.bell) {
            S.bell.classList.toggle('has-unread', n > 0);
            S.bell.setAttribute('aria-label', n ? ('Trung tâm thông báo: ' + n + ' chưa đọc') : 'Trung tâm thông báo');
        }
        paintIdentityChip();
    }

    function buildPanel() {
        if (S.panel) return;
        var panel = el('div', 'bkc-panel bkc-dark');
        panel.id = 'bkcPanel';
        panel.hidden = true;
        panel.setAttribute('role', 'dialog');
        panel.setAttribute('aria-label', 'Trung tâm thông báo');

        var head = el('div', 'bkc-panel-head');
        var titles = el('div');
        titles.appendChild(el('b', 'bkc-panel-title', 'Thông báo'));
        titles.appendChild(el('span', 'bkc-panel-sub', 'Cập nhật tức thời từ quản trị viên'));
        head.appendChild(titles);
        var close = el('button', 'bkc-x', '×');
        close.type = 'button';
        close.id = 'bkcPanelClose';
        close.setAttribute('aria-label', 'Đóng thông báo');
        close.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();          /* không để click ngoài/bell mở lại panel */
            closePanel();
        });
        head.appendChild(close);
        panel.appendChild(head);

        var actions = el('div', 'bkc-panel-actions');
        var markAll = el('button', 'bkc-link-btn', 'Đánh dấu tất cả đã đọc');
        markAll.type = 'button';
        markAll.addEventListener('click', markAllRead);
        actions.appendChild(markAll);
        /* Xoá hàng loạt: chỉ tác động nhóm được phép xoá (8.5.5). */
        var delAll = el('button', 'bkc-link-btn is-danger', 'Xoá thông báo');
        delAll.type = 'button';
        delAll.id = 'bkcDismissAll';
        delAll.addEventListener('click', dismissAll);
        actions.appendChild(delAll);
        S.dismissAllBtn = delAll;
        panel.appendChild(actions);

        var list = el('div', 'bkc-panel-list');
        panel.appendChild(list);
        S.list = list;

        (D.body || D.documentElement).appendChild(panel);
        S.panel = panel;

        /* Bấm bất kỳ khu vực nào khác (menu 3 gạch, đổi giao diện, liên kết…)
           đều đóng panel thông báo — không để panel nổi chồng lên các mục khác.
           Dùng pha capture để vẫn đóng dù nơi khác gọi stopPropagation. */
        if (!S.panelOutsideBound) {
            S.panelOutsideBound = true;
            D.addEventListener('click', function (e) {
                if (!S.panelOpen) return;
                if (S.panel && (S.panel.contains(e.target) || (S.bell && S.bell.contains(e.target)))) return;
                /* Nút mở panel trong What's New không được tính là "bấm ra ngoài". */
                if (e.target && e.target.closest && e.target.closest('#bkcWhatsNew')) return;
                closePanel();
            }, true);
        }

        global.addEventListener('resize', placePanel);
        global.addEventListener('scroll', placePanel, { capture: true, passive: true });
    }

    function placePanel() {
        if (!S.panel || !S.bell || S.panel.hidden) return;
        var r = S.bell.getBoundingClientRect();
        var vw = (D.documentElement && D.documentElement.clientWidth) || global.innerWidth || 360;
        var vh = (D.documentElement && D.documentElement.clientHeight) || global.innerHeight || 640;
        var width = Math.min(368, vw - 16);
        var right = Math.max(8, Math.min(vw - r.right, vw - width - 8));
        S.panel.style.width = width + 'px';
        S.panel.style.right = right + 'px';
        /* Chuông nổi ở nửa dưới màn hình (trang môn học, studio) → mở panel
           lên trên để không bị cắt khỏi khung nhìn. */
        if (r.bottom > vh * 0.52) {
            var bottom = Math.max(8, vh - r.top + 8);
            S.panel.style.top = 'auto';
            S.panel.style.bottom = bottom + 'px';
            S.panel.style.maxHeight = Math.max(180, vh - bottom - 6) + 'px';
        } else {
            var top = Math.min(Math.max(8, r.bottom + 8), Math.max(8, vh - 180));
            S.panel.style.top = top + 'px';
            S.panel.style.bottom = 'auto';
            S.panel.style.maxHeight = Math.max(160, vh - top - 12) + 'px';
        }
    }

    function togglePanel() { if (S.panelOpen) closePanel(); else openPanel(); }

    function openPanel() {
        if (!S.bound && !NOTIFY_ONLY) {
            toast('Hãy chọn học sinh trước khi xem thông báo.', 'info');
            return;
        }
        buildPanel();
        S.panelOpen = true;
        S.panel.hidden = false;
        if (S.bell) S.bell.setAttribute('aria-expanded', 'true');
        renderPanel();
        placePanel();
        loadAnnouncements(true);
    }

    function closePanel() {
        if (!S.panel) return;
        S.panelOpen = false;
        S.panel.hidden = true;
        if (S.bell) { S.bell.setAttribute('aria-expanded', 'false'); S.bell.focus(); }
    }

    /** So sánh số phiên bản kiểu 3.1.10 > 3.1.9 (không so sánh chuỗi). */
    function compareVersion(a, b) {
        var pa = String(a || '').split(/[.+-]/), pb = String(b || '').split(/[.+-]/);
        var len = Math.max(pa.length, pb.length);
        for (var i = 0; i < len; i++) {
            var na = parseInt(pa[i], 10), nb = parseInt(pb[i], 10);
            if (isNaN(na) && isNaN(nb)) continue;
            if (isNaN(na)) return 1;
            if (isNaN(nb)) return -1;
            if (na !== nb) return na - nb;
        }
        return 0;
    }

    function panelGroup(title) {
        var head = el('div', 'bkc-group-title', title);
        return head;
    }

    /* Hàng thông báo + nút xoá. Nút xoá là ANH EM của nút thông báo để không
       lồng <button> trong <button>; hiệu ứng mờ dần rồi mới xoá dữ liệu. */
    function itemRow(item, onDelete, label) {
        var row = el('div', 'bkc-item-row');
        row.appendChild(item);
        if (typeof onDelete === 'function') {
            var del = el('button', 'bkc-item-del');
            del.type = 'button';
            del.title = label || 'Xoá thông báo';
            del.setAttribute('aria-label', label || 'Xoá thông báo');
            del.innerHTML = '<i class="fa-solid fa-trash-can" aria-hidden="true"></i>';
            del.addEventListener('click', function (e) {
                e.preventDefault();
                e.stopPropagation();
                if (row.classList.contains('is-removing')) return;
                row.classList.add('is-removing');
                del.disabled = true;
                /* Khớp thời gian animation co lại trong bk-cloud.css. */
                global.setTimeout(function () { onDelete(); }, 200);
            });
            row.appendChild(del);
        }
        return row;
    }

    function renderPanel() {
        if (!S.list) return;
        S.list.textContent = '';
        var versionEntries = S.changelog.filter(canDismissChangelog);
        var hasAny = S.announcements.length || versionEntries.length || S.reportNotes.length;
        if (S.dismissAllBtn) {
            var canRemove = dismissibleCount();
            S.dismissAllBtn.disabled = canRemove === 0;
            S.dismissAllBtn.textContent = canRemove
                ? 'Xoá thông báo (' + canRemove + ')'
                : 'Xoá thông báo';
        }

        if (S.annLoading && !hasAny) {
            var busy = el('div', 'bkc-loading');
            busy.appendChild(el('span', 'bkc-spinner'));
            busy.appendChild(el('span', null, 'Đang tải thông báo…'));
            S.list.appendChild(busy);
            return;
        }

        if (S.annError && !hasAny) {
            var err = el('div', 'bkc-error');
            err.appendChild(el('i', 'fa-solid fa-triangle-exclamation'));
            err.appendChild(el('p', null, 'Không tải được thông báo.'));
            err.appendChild(el('span', 'bkc-error-detail', clip(S.annError, 180)));
            var retry = el('button', 'bkc-btn bkc-btn-ghost', 'Thử lại');
            retry.type = 'button';
            retry.addEventListener('click', function () { loadAnnouncements(true); });
            err.appendChild(retry);
            S.list.appendChild(err);
            return;
        }

        if (!hasAny) {
            var empty = el('div', 'bkc-empty');
            empty.appendChild(el('i', 'fa-regular fa-bell-slash'));
            empty.appendChild(el('p', null, 'Chưa có thông báo nào.'));
            S.list.appendChild(empty);
            return;
        }

        if (S.reportNotes.length) {
            S.list.appendChild(panelGroup('Phản hồi báo cáo của bạn'));
            S.reportNotes.forEach(function (n) {
                var unread = !n.read_at;
                var item = el('button', 'bkc-item' + (unread ? ' is-unread' : ''));
                item.type = 'button';
                var top = el('div', 'bkc-item-top');
                top.appendChild(el('span', 'bkc-tag bkc-tag-' + (n.kind === 'resolved' ? 'update' : 'important'),
                    n.kind === 'resolved' ? 'Hoàn thiện' : n.kind === 'notice' ? 'Tin nhắn riêng' : 'Báo cáo'));
                top.appendChild(el('span', 'bkc-item-time', relTime(n.created_at)));
                item.appendChild(top);
                item.appendChild(el('b', 'bkc-item-title', n.title));
                item.appendChild(el('span', 'bkc-item-sum', clip(n.body, 120)));
                item.addEventListener('click', function () { openReportNotification(n); });
                /* 8.5.6 — phản hồi báo cáo KHÔNG có nút xoá thông thường: nó
                   thuộc cơ chế báo cáo (đã đọc / hoàn thiện / đóng). */
                S.list.appendChild(item);
            });
        }

        if (S.announcements.length) {
            S.list.appendChild(panelGroup('Thông báo từ quản trị viên'));
            S.announcements.forEach(function (a) {
                var unread = !S.reads[a.id];
                var item = el('button', 'bkc-item' + (unread ? ' is-unread' : ''));
                item.type = 'button';
                item.setAttribute('data-priority', a.priority);

                var top = el('div', 'bkc-item-top');
                top.appendChild(el('span', 'bkc-tag bkc-tag-' + a.type, typeLabel(a.type)));
                if (a.priority === 'high' || a.priority === 'critical') {
                    top.appendChild(el('span', 'bkc-tag bkc-tag-pri', priorityLabel(a.priority)));
                }
                if (a.changelog_version) {
                    top.appendChild(el('span', 'bkc-tag bkc-tag-update', 'v' + a.changelog_version));
                }
                top.appendChild(el('span', 'bkc-item-time', relTime(a.published_at)));
                item.appendChild(top);

                item.appendChild(el('b', 'bkc-item-title', a.title));
                item.appendChild(el('span', 'bkc-item-sum', clip(a.content, 120)));
                item.addEventListener('click', function () { openArticle(a.id); });
                /* Thông báo cập nhật PHIÊN BẢN (có changelog_version) không có
                   nút xoá — chỉ thông báo cập nhật/bảo trì/chung mới xoá được. */
                S.list.appendChild(canDismissAnnouncement(a)
                    ? itemRow(item, function () { dismissAnnouncement(a); }, 'Xoá thông báo')
                    : itemRow(item, null));
            });
        }

        if (versionEntries.length) {
            S.list.appendChild(panelGroup('Cập nhật phiên bản'));
            /* Xếp theo SỐ phiên bản tăng dần: 3.0.0 → 3.1.0 → 3.1.1 → 3.2.0. */
            versionEntries.slice().sort(function (a, b) {
                return compareVersion(a.version, b.version);
            }).forEach(function (entry) {
                var item = el('button', 'bkc-item bkc-item-version');
                item.type = 'button';
                var top = el('div', 'bkc-item-top');
                top.appendChild(el('span', 'bkc-tag bkc-tag-update', 'Phiên bản ' + entry.version));
                top.appendChild(el('span', 'bkc-item-time', relTime(entry.published_at)));
                item.appendChild(top);
                item.appendChild(el('b', 'bkc-item-title', entry.title));
                if (entry.summary) item.appendChild(el('span', 'bkc-item-sum', clip(entry.summary, 120)));
                item.addEventListener('click', function () { openChangelogEntry(entry); });
                S.list.appendChild(itemRow(item, function () { dismissChangelog(entry); },
                    'Xoá thông báo phiên bản ' + entry.version));
            });
        }

        var foot = el('div', 'bkc-panel-foot');
        foot.appendChild(changelogMdLink('Xem CHANGELOG.md'));
        S.list.appendChild(foot);
    }

    /* Mở nội dung đầy đủ của một phiên bản trong trung tâm thông báo. */
    function openChangelogEntry(entry) {
        var wrap = el('div', 'bkc-modal');
        wrap.setAttribute('role', 'dialog');
        wrap.setAttribute('aria-modal', 'true');
        var sheet = el('div', 'bkc-sheet bkc-sheet-wide bkc-dark');
        var head = el('div', 'bkc-sheet-head');
        var titles = el('div', 'bkc-sheet-titles');
        titles.appendChild(el('h2', 'bkc-sheet-title', entry.title));
        var line = el('div', 'bkc-sheet-line');
        line.appendChild(el('span', 'bkc-tag bkc-tag-update', 'Phiên bản ' + entry.version));
        if (entry.published_at) line.appendChild(el('span', 'bkc-tag', fmtDate(entry.published_at)));
        titles.appendChild(line);
        head.appendChild(titles);
        var x = el('button', 'bkc-x', '×');
        x.type = 'button';
        x.setAttribute('aria-label', 'Đóng bản cập nhật');
        head.appendChild(x);
        sheet.appendChild(head);

        var body = el('div', 'bkc-sheet-body');
        if (entry.summary) body.appendChild(el('p', 'bkc-wn-sum', entry.summary));
        body.appendChild(sectionBlock(entry));
        var foot = el('div', 'bkc-sheet-foot');
        foot.appendChild(changelogMdLink('Xem CHANGELOG.md đầy đủ'));
        body.appendChild(foot);
        sheet.appendChild(body);
        wrap.appendChild(sheet);

        var close = function () {
            wrap.remove();
            D.documentElement.classList.remove('bkc-lock');
            D.removeEventListener('keydown', onKey);
        };
        var onKey = function (e) { if (e.key === 'Escape') { e.preventDefault(); close(); } };
        x.addEventListener('click', function (e) { e.stopPropagation(); close(); });
        wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });
        (D.body || D.documentElement).appendChild(wrap);
        D.documentElement.classList.add('bkc-lock');
        D.addEventListener('keydown', onKey);
        x.focus();
    }

    /**
     * Render Markdown nội tuyến an toàn: chỉ tạo text node và các thẻ
     * strong/em/code/a. Không dùng innerHTML, không nhận javascript: URL.
     */
    function safeHref(raw) {
        var url = String(raw || '').trim();
        if (/^(https?:\/\/|mailto:|\/(?!\/)|\.{1,2}\/|#)/i.test(url)) return url;
        return null;
    }

    function appendInlineMd(host, text) {
        var s = String(text == null ? '' : text);
        var re = /(\*\*[^*]+\*\*|__[^_]+__|`[^`]+`|!\[[^\]]*\]\([^)]*\)|\[[^\]]+\]\([^)]*\)|\*[^*\n]+\*|_[^_\n]+_)/g;
        var last = 0;
        var m;
        while ((m = re.exec(s))) {
            if (m.index > last) host.appendChild(D.createTextNode(s.slice(last, m.index)));
            var tok = m[0];
            var node = null;
            if (tok.slice(0, 2) === '**' && tok.slice(-2) === '**') {
                node = el('strong');
                node.textContent = tok.slice(2, -2);
            } else if (tok.slice(0, 2) === '__' && tok.slice(-2) === '__') {
                node = el('strong');
                node.textContent = tok.slice(2, -2);
            } else if (tok.charAt(0) === '`') {
                node = el('code', 'bkc-n-code');
                node.textContent = tok.slice(1, -1);
            } else if (tok.slice(0, 2) === '![') {
                node = D.createTextNode((/^!\[([^\]]*)\]/.exec(tok) || [])[1] || '');
            } else if (tok.charAt(0) === '[') {
                var lm = /^\[([^\]]+)\]\(([^)]*)\)$/.exec(tok);
                var href = lm ? safeHref(lm[2]) : null;
                if (href) {
                    node = el('a', 'bkc-n-link');
                    node.href = href;
                    node.target = '_blank';
                    node.rel = 'noopener noreferrer';
                    node.textContent = lm[1];
                } else {
                    node = D.createTextNode(lm ? lm[1] : tok);
                }
            } else if (tok.charAt(0) === '*') {
                node = el('em');
                node.textContent = tok.slice(1, -1);
            } else if (tok.charAt(0) === '_') {
                node = el('em');
                node.textContent = tok.slice(1, -1);
            }
            if (node) host.appendChild(node);
            last = m.index + tok.length;
        }
        if (last < s.length) host.appendChild(D.createTextNode(s.slice(last)));
    }

    function appendTextBlock(host, text) {
        String(text || '').split(/\n{2,}/).forEach(function (par) {
            if (!par.trim()) return;
            var p = el('p');
            par.split('\n').forEach(function (line, i) {
                if (i) p.appendChild(el('br'));
                appendInlineMd(p, line);
            });
            host.appendChild(p);
        });
    }

    function clip(text, max) {
        var s = String(text || '').replace(/\s+/g, ' ').trim();
        return s.length > max ? s.slice(0, max - 1).trim() + '…' : s;
    }

    function markRead(id) {
        if (S.reads[id]) return Promise.resolve();
        /* Chưa gắn hồ sơ học sinh ở trang chủ: lưu trên thiết bị như chế độ chỉ
           thông báo, để trạng thái đã đọc không mất khi tải lại trang. */
        if (NOTIFY_ONLY || !S.bound || !S.student) {
            S.reads[id] = new Date().toISOString();
            saveLocalReads(S.reads);
            paintBell();
            if (S.panelOpen) renderPanel();
            return Promise.resolve();
        }
        S.reads[id] = new Date().toISOString();
        saveLocalReads(S.reads);
        paintBell();
        return client().from('announcement_reads').upsert({
            student_id: S.student.id,
            announcement_id: id,
            read_at: S.reads[id]
        }, { onConflict: 'student_id,announcement_id' }).then(function (res) {
            if (res.error) console.warn('[BKCloud] markRead', res.error.message);
        });
    }

    function markAllRead() {
        markAllReportNotesRead();
        var unread = S.announcements.filter(function (a) { return !S.reads[a.id]; });
        if (!unread.length) { toast('Bạn đã đọc tất cả thông báo.', 'info'); return; }
        var stamp = new Date().toISOString();
        unread.forEach(function (a) { S.reads[a.id] = stamp; });
        saveLocalReads(S.reads);
        paintBell();
        renderPanel();
        /* Chưa gắn hồ sơ: chỉ lưu trên thiết bị (như trang chỉ thông báo). */
        if (NOTIFY_ONLY || !S.bound || !S.student) {
            toast('Đã đánh dấu tất cả thông báo là đã đọc', 'success');
            return;
        }
        var rows = unread.map(function (a) {
            return { student_id: S.student.id, announcement_id: a.id, read_at: stamp };
        });
        paintBell();
        renderPanel();
        client().from('announcement_reads')
            .upsert(rows, { onConflict: 'student_id,announcement_id' })
            .then(function (res) {
                if (res.error) toast('Không lưu được trạng thái đã đọc: ' + res.error.message, 'error');
                else toast('Đã đánh dấu tất cả thông báo là đã đọc', 'success');
            });
    }

    /* ------------------------- Đọc đầy đủ thông báo --------------------- */
    function closeArticle() {
        if (!S.article) return;
        S.article.remove();
        S.article = null;
        D.documentElement.classList.remove('bkc-lock');
        D.removeEventListener('keydown', onArticleKey);
    }
    function onArticleKey(e) {
        if (e.key === 'Escape') { e.preventDefault(); closeArticle(); }
        else if (e.key === 'Tab' && S.article && global.BK && global.BK.ui && global.BK.ui.trapFocus) {
            global.BK.ui.trapFocus(e, S.article.querySelector('.bkc-sheet'));
        }
    }

    function openArticle(id) {
        var item = S.announcements.filter(function (a) { return a.id === id; })[0];
        if (!item) return;
        markRead(item.id);
        closeArticle();

        var wrap = el('div', 'bkc-modal');
        wrap.setAttribute('role', 'dialog');
        wrap.setAttribute('aria-modal', 'true');
        var sheet = el('div', 'bkc-sheet bkc-dark');
        var head = el('div', 'bkc-sheet-head');
        var titles = el('div', 'bkc-sheet-titles');
        var line = el('div', 'bkc-sheet-line');
        line.appendChild(el('span', 'bkc-tag bkc-tag-' + item.type, typeLabel(item.type)));
        line.appendChild(el('span', 'bkc-tag', priorityLabel(item.priority)));
        if (item.published_at) line.appendChild(el('span', 'bkc-tag', fmtDate(item.published_at)));
        titles.appendChild(line);
        titles.appendChild(el('h2', 'bkc-sheet-title', item.title));
        head.appendChild(titles);
        var x = el('button', 'bkc-x', '×');
        x.type = 'button';
        x.setAttribute('aria-label', 'Đóng thông báo');
        x.addEventListener('click', closeArticle);
        head.appendChild(x);
        sheet.appendChild(head);

        var body = el('div', 'bkc-sheet-body');
        appendTextBlock(body, item.content);
        sheet.appendChild(body);

        var foot = el('div', 'bkc-sheet-foot');
        if (item.changelog_version) {
            var versionEntry = S.changelog.filter(function (e) {
                return e.version === item.changelog_version;
            })[0];
            if (versionEntry) {
                var vBtn = el('button', 'bkc-btn bkc-btn-ghost', 'Xem phiên bản ' + item.changelog_version);
                vBtn.type = 'button';
                vBtn.addEventListener('click', function () {
                    closeArticle();
                    openChangelogEntry(versionEntry);
                });
                foot.appendChild(vBtn);
            }
        }
        var btn = el('button', 'bkc-btn', 'Đóng');
        btn.type = 'button';
        btn.addEventListener('click', closeArticle);
        foot.appendChild(btn);
        sheet.appendChild(foot);

        wrap.appendChild(sheet);
        wrap.addEventListener('click', function (e) { if (e.target === wrap) closeArticle(); });
        (D.body || D.documentElement).appendChild(wrap);
        S.article = wrap;
        D.documentElement.classList.add('bkc-lock');
        D.addEventListener('keydown', onArticleKey);
        x.focus();
    }

    /* ---------------------------------------------------------------------
       Changelog — khu vực "What's New" + xem toàn bộ lịch sử
       ------------------------------------------------------------------ */
    var CAT_LABEL = {
        features: 'Tính năng mới', improvements: 'Cải tiến', fixes: 'Sửa lỗi',
        ui: 'Giao diện', performance: 'Hiệu năng', security: 'Bảo mật',
        notice: 'Thông báo', other: 'Khác'
    };

    function loadChangelog() {
        if (!S.ready) return Promise.resolve([]);
        S.clLoading = true;
        S.clError = null;
        if (S.panelOpen) renderPanel();
        return cachedRead('changelog:v1' + cacheVersionSuffix(), 300000, false, function () {
            return client().from('changelog')
                .select('id, version, title, summary, content, category, published_at')
                .eq('is_published', true)
                .order('published_at', { ascending: false })
                .limit(40)
                .then(function (res) {
                    if (res.error) throw res.error;
                    return res.data || [];
                });
        }).then(function (rows) {
                S.changelog = rows || [];
                S.clLoading = false;
                renderWhatsNew();
                renderPanel();
                emit('changelog', S.changelog);
                return S.changelog;
            }).catch(function (err) {
                S.clLoading = false;
                S.clError = err && err.message ? err.message : 'Không tải được changelog.';
                console.warn('[BKCloud] changelog', err);
                renderWhatsNew();
                if (S.panelOpen) renderPanel();
                return [];
            });
    }

    /* ---------------------------------------------------------------------
       Feature flags công khai (app_settings: public.*)
       ------------------------------------------------------------------ */
    function loadSiteFlags() {
        if (!S.ready) return Promise.resolve({});
        try {
            return cachedRead('site-flags:v1', 60000, false, function () {
                return client().from('app_settings')
                    .select('key, value')
                    .like('key', 'public.%')
                    .then(function (res) {
                        if (res.error) throw res.error;
                        return res.data || [];
                    });
            }).then(function (rows) {
                    var flags = {};
                    (rows || []).forEach(function (row) { flags[row.key] = row.value; });
                    S.flags = flags;
                    S.flagsLoaded = true;
                    renderMaintenance();
                    renderWhatsNew();
                    emit('flags', flags);
                    return flags;
                })
                .catch(function (err) {
                    console.warn('[BKCloud] flags', err);
                    return {};
                });
        } catch (err) {
            console.warn('[BKCloud] flags', err);
            return Promise.resolve({});
        }
    }

    function renderMaintenance() {
        var cfg = S.flags ? S.flags['public.maintenance'] : null;
        /* Màn hình bảo trì DUY NHẤT do bk-shell dựng (có Đăng nhập Founder).
           bk-cloud chỉ phát trạng thái, không tự vẽ thông báo thứ hai. */
        if (S.maintenanceNode && S.maintenanceNode.parentNode) {
            S.maintenanceNode.parentNode.removeChild(S.maintenanceNode);
        }
        S.maintenanceNode = null;
        try {
            global.dispatchEvent(new global.CustomEvent('bk:maintenance', {
                detail: cfg && cfg.enabled ? cfg : { enabled: false }
            }));
        } catch (e) { }
    }

    function sectionBlock(entry) {
        var frag = D.createDocumentFragment();
        var sections = Array.isArray(entry.content) ? entry.content : [];
        sections.forEach(function (section) {
            var group = el('div', 'bkc-cat');
            group.appendChild(el('div', 'bkc-cat-title', CAT_LABEL[section.category] || 'Khác'));
            var ul = el('ul', 'bkc-cat-list');
            (section.items || []).forEach(function (text) {
                var li = el('li');
                appendInlineMd(li, text);
                ul.appendChild(li);
            });
            group.appendChild(ul);
            frag.appendChild(group);
        });
        return frag;
    }

    /* Đường dẫn tới CHANGELOG.md đầy đủ — trình xem markdown của trang xử lý. */
    function changelogMdLink(label) {
        var link = el('button', 'bkc-btn bkc-btn-ghost bkc-md-link', label || 'CHANGELOG.md');
        link.type = 'button';
        link.title = 'Xem toàn bộ lịch sử phiên bản trong CHANGELOG.md';
        link.addEventListener('click', openChangelogFile);
        return link;
    }

    function openChangelogFile() {
        if (typeof global.openChangelogMd === 'function') { global.openChangelogMd(); return; }
        if (global.BKReadme) global.BKReadme.open('CHANGELOG.md', 'CHANGELOG.md');
    }

    /* Phiên bản mới nhất theo SỐ phiên bản (không theo ngày đăng). */
    function latestChangelog() {
        if (!S.changelog.length) return null;
        return S.changelog.slice().sort(function (a, b) {
            return compareVersion(b.version, a.version);
        })[0];
    }

    function flagEnabled(key, fallback) {
        var value = S.flags ? S.flags[key] : null;
        if (value == null) return fallback;
        if (typeof value === 'boolean') return value;
        if (typeof value === 'object' && value.enabled !== undefined) return !!value.enabled;
        return fallback;
    }

    /* Cập nhật gần nhất — chỉ hiển thị khi trang đăng ký data-bk-whatsnew
       hoặc đã có sẵn khung #bkcWhatsNew. Studio / Word & Paint không đăng ký. */
    function renderWhatsNew() {
        var host = D.getElementById('bkcWhatsNew');
        if (!host && !WHATSNEW_OPT_IN) return;
        if (!host) {
            var main = D.querySelector('main');
            if (!main) return;
            host = el('section', 'bkc-whatsnew bkc-dark');
            host.id = 'bkcWhatsNew';
            var anchor = main.children[1] || main.firstElementChild;
            if (anchor && anchor.nextSibling) main.insertBefore(host, anchor.nextSibling);
            else main.appendChild(host);
        }
        host.classList.add('bkc-dark');
        host.textContent = '';

        if (!flagEnabled('public.whatsnew', true)) { host.hidden = true; return; }
        if (S.clLoading && !S.changelog.length) {
            host.hidden = false;
            var busy = el('div', 'bkc-loading');
            busy.appendChild(el('span', 'bkc-spinner'));
            busy.appendChild(el('span', null, 'Đang tải cập nhật…'));
            host.appendChild(busy);
            return;
        }
        if (S.clError && !S.changelog.length) {
            host.hidden = false;
            var err = el('div', 'bkc-error');
            err.appendChild(el('i', 'fa-solid fa-triangle-exclamation'));
            err.appendChild(el('p', null, 'Không tải được cập nhật gần đây.'));
            var retry = el('button', 'bkc-btn bkc-btn-ghost', 'Thử lại');
            retry.type = 'button';
            retry.addEventListener('click', function () { loadChangelog(); });
            err.appendChild(retry);
            host.appendChild(err);
            return;
        }

        var entries = S.changelog.slice().sort(function (a, b) {
            return compareVersion(a.version, b.version);
        }).reverse();
        if (!entries.length) { host.hidden = true; return; }
        host.hidden = false;

        var head = el('div', 'bkc-wn-head');
        var left = el('div');
        var line = el('div', 'bkc-wn-line');
        line.appendChild(el('span', 'bkc-tag bkc-tag-update', 'v' + entries[0].version));
        if (entries[0].published_at) line.appendChild(el('span', 'bkc-tag', fmtDate(entries[0].published_at)));
        left.appendChild(line);
        left.appendChild(el('h2', 'bkc-wn-title', 'Cập nhật gần đây'));
        left.appendChild(el('p', 'bkc-wn-sum', 'Những thay đổi mới nhất của Bá Khí, lấy từ CHANGELOG.md.'));
        head.appendChild(left);

        var actions = el('div', 'bkc-wn-actions');
        var all = el('button', 'bkc-btn bkc-btn-ghost', 'Xem tất cả cập nhật');
        all.type = 'button';
        all.addEventListener('click', function (e) { e.stopPropagation(); openPanel(); });
        actions.appendChild(all);
        actions.appendChild(changelogMdLink());
        head.appendChild(actions);
        host.appendChild(head);

        /* CHỈ phiên bản mới nhất. Nội dung quá 10 dòng thì thu gọn 10 dòng đầu;
           nút "Xem thêm" mở toàn bộ, "Thu gọn" trả lại. Lịch sử cũ vẫn nằm
           trong nút "Xem tất cả cập nhật" (không xoá dữ liệu changelog). */
        var latest = entries[0];
        var body = el('div', 'bkc-wn-body');
        body.id = 'bkcWhatsNewList';
        var list = el('div', 'bkc-wn-list');
        list.appendChild(wnItem(latest));

        var lines = [];
        var sections = Array.isArray(latest.content) ? latest.content : [];
        sections.forEach(function (sec) {
            var items = Array.isArray(sec && sec.items) ? sec.items : [];
            items.forEach(function (text) {
                if (text == null || text === '') return;
                lines.push({ category: (sec && sec.category) || 'other', text: String(text) });
            });
        });

        if (lines.length) {
            var lineBox = el('div', 'bkc-wn-lines');
            var visible = wnExpanded ? lines : lines.slice(0, WN_LIMIT);
            visible.forEach(function (line) {
                var row = el('div', 'bkc-wn-line-item');
                row.appendChild(el('span', 'bkc-tag bkc-tag-update', CAT_LABEL[line.category] || 'Khác'));
                row.appendChild(el('span', 'bkc-wn-line-text', line.text));
                lineBox.appendChild(row);
            });
            list.appendChild(lineBox);
        }
        body.appendChild(list);
        host.appendChild(body);

        if (lines.length > WN_LIMIT) {
            var foot = el('div', 'bkc-wn-foot');
            var more = el('button', 'bkc-btn bkc-btn-ghost');
            more.type = 'button';
            more.id = 'bkcWhatsNewMore';
            more.textContent = wnExpanded ? 'Thu gọn' : 'Xem thêm';
            more.setAttribute('aria-expanded', wnExpanded ? 'true' : 'false');
            more.setAttribute('aria-controls', 'bkcWhatsNewList');
            more.addEventListener('click', function () {
                wnExpanded = !wnExpanded;
                renderWhatsNew();
                var again = D.getElementById('bkcWhatsNew');
                if (again && again.scrollIntoView) {
                    try { again.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) { }
                }
            });
            foot.appendChild(el('span', 'bkc-wn-count',
                (wnExpanded ? lines.length : WN_LIMIT) + ' / ' + lines.length + ' dòng'));
            foot.appendChild(more);
            host.appendChild(foot);
        }
    }

    /** Một mục What's New gọn: phiên bản, ngày, tiêu đề, tóm tắt. */
    function wnItem(entry) {
        var card = el('article', 'bkc-cl-card');
        var line = el('div', 'bkc-sheet-line');
        line.appendChild(el('span', 'bkc-tag bkc-tag-update', 'v' + entry.version));
        if (entry.category) line.appendChild(el('span', 'bkc-tag', CAT_LABEL[entry.category] || 'Khác'));
        if (entry.published_at) line.appendChild(el('span', 'bkc-tag', fmtDate(entry.published_at)));
        card.appendChild(line);
        card.appendChild(el('h3', 'bkc-cl-title', entry.title));
        if (entry.summary) card.appendChild(el('p', 'bkc-wn-sum', entry.summary));
        return card;
    }

    function entryCard(entry) {
        var card = el('article', 'bkc-cl-card');
        var line = el('div', 'bkc-sheet-line');
        line.appendChild(el('span', 'bkc-tag bkc-tag-update', 'v' + entry.version));
        line.appendChild(el('span', 'bkc-tag', CAT_LABEL[entry.category] || 'Khác'));
        if (entry.published_at) line.appendChild(el('span', 'bkc-tag', fmtDate(entry.published_at)));
        card.appendChild(line);
        card.appendChild(el('h3', 'bkc-cl-title', entry.title));
        if (entry.summary) card.appendChild(el('p', 'bkc-wn-sum', entry.summary));
        card.appendChild(sectionBlock(entry));
        return card;
    }

    function openChangelogHistory() {
        var wrap = el('div', 'bkc-modal');
        wrap.setAttribute('role', 'dialog');
        wrap.setAttribute('aria-modal', 'true');
        var sheet = el('div', 'bkc-sheet bkc-sheet-wide bkc-dark');
        var head = el('div', 'bkc-sheet-head');
        var titles = el('div', 'bkc-sheet-titles');
        titles.appendChild(el('h2', 'bkc-sheet-title', 'Lịch sử cập nhật Bá Khí'));
        head.appendChild(titles);
        var x = el('button', 'bkc-x', '×');
        x.type = 'button';
        x.setAttribute('aria-label', 'Đóng lịch sử cập nhật');
        head.appendChild(x);
        sheet.appendChild(head);

        var body = el('div', 'bkc-sheet-body');
        if (!S.changelog.length) {
            body.appendChild(el('p', 'bkc-muted', 'Chưa có bản cập nhật nào được xuất bản.'));
        } else {
            S.changelog.forEach(function (entry) { body.appendChild(entryCard(entry)); });
        }
        sheet.appendChild(body);
        var foot = el('div', 'bkc-sheet-foot');
        foot.appendChild(changelogMdLink('Xem CHANGELOG.md đầy đủ'));
        sheet.appendChild(foot);
        wrap.appendChild(sheet);
        var close = function () {
            wrap.remove();
            D.documentElement.classList.remove('bkc-lock');
            D.removeEventListener('keydown', onKey);
        };
        var onKey = function (e) { if (e.key === 'Escape') { e.preventDefault(); close(); } };
        x.addEventListener('click', close);
        wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });
        (D.body || D.documentElement).appendChild(wrap);
        D.documentElement.classList.add('bkc-lock');
        D.addEventListener('keydown', onKey);
        x.focus();
    }

    /* ---------------------------------------------------------------------
       Đồng bộ tiến trình học tập
       ------------------------------------------------------------------ */
    function snapshot() {
        if (!global.BK || !BK.store) return null;
        var s = BK.store.get();
        var prefs = {};
        Object.keys(s.prefs || {}).forEach(function (k) {
            if (k !== 'cloud') prefs[k] = s.prefs[k];
        });
        var signals = null;
        try { if (BK.signals && BK.signals.get) signals = BK.signals.get(); } catch (e) { signals = null; }
        var badges = null;
        try { if (BK.badges && BK.badges.snapshot) badges = BK.badges.snapshot(); } catch (e) { badges = null; }
        var out = {
            practice: s.practice, review: s.review, notes: s.notes,
            bookmarks: s.bookmarks, history: s.history,
            /* 8.2.0 — Learning Intelligence dùng chung student_progress,
               không mở bảng thứ hai cho cùng một dữ liệu. */
            plans: s.plans || [], goals: s.goals || [],
            revisionSessions: s.revisionSessions || [],
            achievements: s.achievements, prefs: prefs
        };
        if (signals) out.signals = signals;
        if (badges) out.badges = badges;
        return out;
    }

    /* ---------------------------------------------------------------------
       Đồng bộ hồ sơ + thành tích đã xác minh (Edge Function student-profile)
       ------------------------------------------------------------------ */
    function scheduleStudentSync(delay) {
        if (!S.bound || S.studentDisabled) return;
        clearTimeout(S.studentTimer);
        S.studentTimer = setTimeout(function () { syncStudent(); }, delay || 1800);
    }

    function profileHasContent(p) {
        if (!p) return false;
        return !!(p.nickname || p.bio || p.avatar || p.banner ||
            (p.links && p.links.length) || (p.frame && p.frame !== 'none') ||
            (p.prefs && p.prefs.animateAvatarBorders === false));
    }

    /* Số tin nhắn Chat chưa đọc, dùng cho chấm đỏ trên avatar và menu hồ sơ.
       Chat-api bootstrap là nguồn chuẩn; trang Chat có thể đẩy số đã tính sẵn. */
    function setChatUnread(n) {
        var next = Math.max(0, Number(n) || 0);
        if (next === S.chatUnread) return;
        S.chatUnread = next;
        emit('chat-unread', { count: next });
    }

    function refreshChatUnread() {
        if (!S.bound || S.chatUnreadBusy) return Promise.resolve(S.chatUnread);
        var fn = CFG.functions && CFG.functions.chat;
        if (!fn) return Promise.resolve(S.chatUnread);
        S.chatUnreadBusy = true;
        return api(fn, { action: 'bootstrap' }).then(function (data) {
            S.chatUnreadBusy = false;
            setChatUnread(data && data.totalUnread);
            return S.chatUnread;
        }).catch(function () {
            S.chatUnreadBusy = false;
            return S.chatUnread;
        });
    }

    function scheduleChatUnread(delay) {
        if (!S.bound) return;
        clearTimeout(S.chatUnreadTimer);
        S.chatUnreadTimer = setTimeout(refreshChatUnread, delay || 1500);
    }

    function syncStudent() {
        if (!S.bound || S.studentDisabled) return Promise.resolve(null);
        if (S.studentBusy) {
            /* Có thay đổi badge đến trong lúc đang kéo hồ sơ: hẹn lượt kế tiếp
               thay vì bỏ mất sự kiện realtime. */
            scheduleStudentSync(900);
            return Promise.resolve(null);
        }
        var fn = CFG.functions && CFG.functions.studentProfile;
        if (!fn) return Promise.resolve(null);
        var local = null;
        try { local = (global.BKProfile && BKProfile.get) ? BKProfile.get() : null; } catch (e) { local = null; }

        /*
         * Lần đầu sau khi gắn học sinh luôn KÉO từ Supabase (sync), không đẩy
         * bản localStorage cũ lên. Nhờ vậy đổi máy/đổi trình duyệt vẫn thấy
         * đúng avatar và hồ sơ. Những lần sau chỉ update khi có thay đổi local
         * chưa được đẩy (profileDirty) hoặc bản local mới hơn server.
         */
        var firstPull = !S.profilePulled;
        var push = !!(S.profileDirty ||
            (!firstPull && local && local.updatedAt && local.updatedAt > (S.profileServerAt || 0)));
        var body = { action: push ? 'update' : 'sync' };
        if (push) body.profile = local;
        S.studentBusy = true;
        return api(fn, body).then(function (data) {
            S.studentBusy = false;
            S.studentError = null;
            S.lastStudentAt = now();
            if (!data || !data.ok) return data;
            if (data.profile && data.profile.updatedAt) S.profileServerAt = Number(data.profile.updatedAt) || 0;
            S.applyingRemote = true;
            try {
                if (global.BKProfile && BKProfile.applyRemote && data.profile) {
                    if (!push && firstPull) {
                        /*
                         * Lần kéo đầu tiên:
                         *  - Supabase trống mà máy có dữ liệu → đẩy local lên.
                         *  - Local mới hơn server (vừa đổi avatar/bìa nhưng chưa
                         *    kịp đẩy) → giữ local và đẩy lên, KHÔNG ghi đè.
                         *  - Còn lại → Supabase thắng, kể cả khi timestamp cũ hơn.
                         */
                        var serverEmpty = !profileHasContent(data.profile);
                        var current = BKProfile.get ? BKProfile.get() : null;
                        var localNewer = profileHasContent(current) &&
                            Number(current.updatedAt || 0) > Number(data.profile.updatedAt || 0);
                        if ((serverEmpty || localNewer) && profileHasContent(current)) {
                            S.profileDirty = true;
                            scheduleStudentSync(350);
                        } else {
                            BKProfile.applyRemote(data.profile, { force: true });
                        }
                    } else if (push) {
                        /* Đẩy xong: lấy timestamp máy chủ để hai bên khớp nhau. */
                        BKProfile.applyRemote(data.profile, { force: true });
                    } else {
                        BKProfile.applyRemote(data.profile);
                    }
                }
                if (global.BK && BK.badges && BK.badges.applyServer) {
                    BK.badges.applyServer(data.badges || [], { authoritative: true });
                }
                /* 8.3.6: máy chủ trả danh sách khung được dùng. Trước đây client
                   bỏ qua trường này nên bộ chọn khung chỉ thấy dữ liệu cục bộ và
                   trang bị xong lại bị coi là "chưa mở". */
                if (Array.isArray(data.frames) && global.BKProfile &&
                    typeof BKProfile.setOwnedFrames === 'function') {
                    try { BKProfile.setOwnedFrames(data.frames); } catch (e) { }
                }
            } catch (e) { /* hồ sơ/badge hỏng không được chặn đồng bộ tiến trình */ }
            S.applyingRemote = false;
            if (firstPull && !push) S.profilePulled = true;
            if (push) S.profileDirty = false;
            /* 8.3.6: khung không hợp lệ chỉ báo MỘT lần và nói rõ máy chủ đã giữ
               khung hiện tại, thay vì lặp lại lỗi mỗi lần đồng bộ. */
            if (data.frameRejected && !S.frameRejectedNotified) {
                S.frameRejectedNotified = true;
                toast('Khung avatar này chưa được mở nên máy chủ giữ khung hiện tại. ' +
                    'Hãy chọn khung khác trong Hồ sơ.', 'info');
            } else if (!data.frameRejected) {
                S.frameRejectedNotified = false;
            }
            emit('student', data);
            return data;
        }).catch(function (err) {
            S.studentBusy = false;
            S.studentError = err;
            /* Edge Function chưa deploy (404) hoặc chưa bật: tắt hẳn để trang im lặng. */
            if (err && (err.status === 404 || err.code === 'HTTP_404')) {
                S.studentDisabled = true;
                S.studentError = null;
            }
            return null;
        });
    }

    function scheduleSync() {
        if (!S.bound || S.applyingRemote) return;
        clearTimeout(S.syncTimer);
        setSyncState('pending', 'Đang lưu…');
        S.syncTimer = setTimeout(function () { doSync(false); }, CFG.syncDebounceMs || 2500);
    }

    function doSync(isRetry) {
        if (!S.bound || S.syncing) return Promise.resolve();
        var payload = snapshot();
        if (!payload) return Promise.resolve();
        S.syncing = true;
        return api(CFG.functions.syncProgress, {
            payload: payload,
            updated_at: new Date().toISOString()
        }).then(function (data) {
            S.syncing = false;
            S.syncError = null;
            S.lastSyncAt = now();
            setSyncState('ok', 'Đã đồng bộ');
            if (data && data.progress) {
                S.applyingRemote = true;
                try { if (global.BK && BK.cloud && BK.cloud.merge) BK.cloud.merge(data.progress); } catch (e) { }
                S.applyingRemote = false;
            }
            emit('synced', data);
            if (!S.lastStudentAt || now() - S.lastStudentAt > 60000) scheduleStudentSync(600);
            return data;
        }).catch(function (err) {
            S.syncing = false;
            S.syncError = err;
            setSyncState('error', 'Chưa đồng bộ được');
            if (!isRetry) scheduleRetry(1);
            return null;
        });
    }

    function scheduleRetry(attempt) {
        clearTimeout(S.retrying);
        var delay = Math.min(120000, 5000 * Math.pow(3, Math.max(0, attempt - 1)));
        S.retrying = setTimeout(function () {
            doSync(true).then(function (res) {
                if (!res && attempt < 5) scheduleRetry(attempt + 1);
                if (res) setSyncState('ok', 'Đã đồng bộ');
            });
        }, delay);
    }

    /* ---------------------------------------------------------------------
       Khởi động
       ------------------------------------------------------------------ */
    /* Số phiên bản dùng cho ?v= của CSS nạp muộn. bk-version.js là defer nên
       thường CHƯA chạy khi injectCss() gọi: đọc ?v= của một asset đã có trong
       HTML (bump-version.js cập nhật tất cả), nếu không mới rơi về BK.version.
       Bản cũ ghi cứng '3.9.0' nên trình duyệt giữ CSS cũ mãi. */
    function assetVersion() {
        var nodes = D.querySelectorAll('script[src*="assets/bakhi/"], link[href*="assets/bakhi/"]');
        for (var i = 0; i < nodes.length; i++) {
            var m = (nodes[i].getAttribute('src') || nodes[i].getAttribute('href') || '').match(/[?&]v=([0-9][0-9.]*)/);
            if (m) return m[1];
        }
        return (global.BAKHI_VERSION && global.BAKHI_VERSION.app) || '3.9.0';
    }

    function injectCss() {
        if (D.querySelector('link[data-bk-cloud]')) return;
        var link = D.createElement('link');
        link.rel = 'stylesheet';
        link.href = basePath() + 'assets/bakhi/bk-cloud.css?v=' + assetVersion();
        link.setAttribute('data-bk-cloud', '1');
        (D.head || D.documentElement).appendChild(link);
    }

    function subscribeRealtime() {
        if (!S.ready || S.channel) return;
        try {
            S.realtime = 'connecting';
            S.channel = client().channel('bakhi-public')
                .on('postgres_changes', { event: '*', schema: 'public', table: 'announcements' }, function () {
                    /* force = true: bỏ qua cache 5 giây, nếu không thông báo mới sẽ
                       không hiện ngay khi vừa mở panel hoặc vừa poll xong. */
                    loadAnnouncements(true);
                    toast('Có thông báo mới', 'info');
                })
                .on('postgres_changes', { event: '*', schema: 'public', table: 'changelog' }, function () {
                    loadChangelog();
                })
                .on('postgres_changes', { event: '*', schema: 'public', table: 'app_settings' }, function () {
                    loadSiteFlags();
                    try { global.dispatchEvent(new global.CustomEvent('bk:settings-changed')); } catch (e) { }
                })
                .on('postgres_changes', { event: '*', schema: 'public', table: 'report_notifications' }, function (payload) {
                    var row = payload && payload.new;
                    var me = S.student || cachedIdentity();
                    if (!row || !me || String(row.student_id) !== String(me.id)) return;
                    loadReportNotes(true).then(function () {
                        toast('Có phản hồi mới cho báo cáo của bạn', 'info');
                    });
                })
                .on('postgres_changes', { event: '*', schema: 'public', table: 'student_badges' }, function () {
                    /* Trao/thu hồi badge ở tab hoặc thiết bị khác → tải lại hồ sơ ngay. */
                    syncStudent();
                })
                .on('postgres_changes', { event: '*', schema: 'public', table: 'chat_messages' }, function (payload) {
                    var row = payload && (payload.new || payload.old);
                    if (!row || !S.student || row.student_id === S.student.id) return;
                    scheduleChatUnread(1200);
                })
                .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'chat_members' }, function () {
                    /* Đọc ở tab/thiết bị khác → đồng bộ chấm đỏ trên avatar. */
                    scheduleChatUnread(900);
                })
                .on('postgres_changes', { event: '*', schema: 'public', table: 'chat_conversation_prefs' }, function () {
                    /* Ghim/lưu trữ ở thiết bị khác → tính lại số chưa đọc. */
                    scheduleChatUnread(900);
                })
                .subscribe(function (status) {
                    if (status === 'SUBSCRIBED') {
                        S.realtime = 'connected';
                        /* Kết nối lại sau gián đoạn → đọc lại app_settings để đồng bộ
                           trạng thái bảo trì mà không cần tải lại trang. */
                        loadSiteFlags();
                    }
                    else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') S.realtime = 'error';
                    else if (status === 'CLOSED') S.realtime = 'closed';
                });
        } catch (e) { S.realtime = 'error'; console.warn('[BKCloud] realtime', e); }

        clearInterval(S.pollTimer);
        S.pollTimer = setInterval(function () {
            if (D.hidden) return;
            loadAnnouncements();
        }, CFG.pollMs || 60000);
    }

    /* Khi header không đủ chỗ, ẩn bớt nút phụ để không bị tràn (thay bằng
       mục tương ứng trong menu 3 gạch). */
    function fitHeader() {
        var header = D.querySelector('header');
        if (!header) return;
        var inner = header.firstElementChild || header;
        D.documentElement.classList.remove('bk-hdr-tight');
        var overflow = inner.scrollWidth - inner.clientWidth > 1;
        if (!overflow) {
            /* Thử lại khi cửa sổ hẹp: nếu vẫn tràn thì bật chế độ gọn. */
            overflow = header.scrollWidth - header.clientWidth > 1;
        }
        if (overflow) D.documentElement.classList.add('bk-hdr-tight');
    }

    function scheduleFitHeader() {
        clearTimeout(S.fitTimer);
        S.fitTimer = setTimeout(fitHeader, 120);
    }

    function mountHeaderFit() {
        fitHeader();
        global.addEventListener('resize', scheduleFitHeader);
        global.addEventListener('orientationchange', scheduleFitHeader);
        if (global.ResizeObserver) {
            try { new global.ResizeObserver(scheduleFitHeader).observe(D.querySelector('header')); } catch (e) { }
        }
    }

    function mountSyncIndicator() {
        if (D.getElementById('bkcSyncState')) return;
        var node = el('span', 'bkc-sync-state', '');
        node.id = 'bkcSyncState';
        node.hidden = true;
        var anchor = D.getElementById('bkcBell');
        if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(node, anchor);
    }

    function unlockBoot() {
        try { D.documentElement.classList.remove('bk-boot-lock'); } catch (e) { }
        var splash = D.getElementById('bkBootSplash');
        if (splash) splash.parentNode && splash.parentNode.removeChild(splash);
    }

    /* Trang môn học / bài học / studio: chỉ chuông + thông báo realtime,
       không mở màn hình nhận diện và không đồng bộ tiến trình học tập. */
    function bootNotifyOnly() {
        injectCss();
        if (typeof CFG.configured === 'function' && !CFG.configured()) { unlockBoot(); return; }
        buildBell();
        ensureReady().then(function () {
            subscribeRealtime();
            loadAnnouncements(true);
            loadChangelog();
            loadSiteFlags();
            unlockBoot();
            emit('ready', { bound: false, notifyOnly: true });
        }).catch(function (err) {
            /* Trang bài học vẫn phải dùng được khi mất mạng hoặc thiếu cấu hình. */
            S.error = err;
            unlockBoot();
            console.warn('[BKCloud] notify-only:', err && err.message);
        });
        global.addEventListener('online', function () { loadAnnouncements(true); });
    }

    function boot() {
        injectCss();
        /* Trang Administrator Dashboard không cần nhận diện học sinh. */
        if (global.BK_ADMIN_ONLY) { unlockBoot(); return; }
        if (NOTIFY_ONLY) { bootNotifyOnly(); return; }
        if (typeof CFG.configured === 'function' && !CFG.configured()) {
            configWarning();
            unlockBoot();
            return;
        }
        buildBell();
        mountSyncIndicator();
        mountHeaderFit();
        /* Mạng chậm không được giữ nội dung ẩn: sau 0,7 giây trang vẫn hiện.
           Màn hình nhận diện mở sau đó nếu chưa gắn hồ sơ. */
        global.setTimeout(unlockBoot, 700);
        ensureReady().then(function () {
            setSyncState('pending', 'Đang kết nối…');
            return api(CFG.functions.bindSession, {});
        }).then(function (data) {
            if (data && data.bound) {
                applyBinding(data);
                setSyncState('ok', 'Đã đồng bộ');
            } else {
                setIdentity(null);
                openGate();
                setSyncState('idle', 'Chưa chọn học sinh');
            }
            unlockBoot();
            subscribeRealtime();
            if (!S.publicLoaded) {
                loadAnnouncements(true);
                loadChangelog();
                loadSiteFlags();
            }
            if (global.BK && BK.store && BK.store.on) {
                BK.store.on('save', scheduleSync);
            }
            /* Hồ sơ và thành tích: đẩy khi có thay đổi, kéo khi mở trang. */
            try {
                if (global.BKProfile && BKProfile.on) {
                    BKProfile.on(function (d) {
                        if (d && d.kind === 'save') {
                            S.profileDirty = true;
                            scheduleStudentSync(250);
                        }
                    });
                }
                if (global.BK && BK.badges && BK.badges.on) {
                    BK.badges.on(function (d) { if (d && d.kind === 'unlock') scheduleStudentSync(1200); });
                }
            } catch (e) { }
            scheduleStudentSync(1200);
            scheduleChatUnread(2200);
            global.addEventListener('online', function () {
                if (S.bound) { doSync(true); syncStudent(); refreshChatUnread(); }
                loadAnnouncements(true);
            });
            emit('ready', { bound: S.bound });
        }).catch(function (err) {
            S.fatal = err;
            setSyncState('error', 'Mất kết nối');
            fatalNotice(err.message || OFFLINE_MSG);
            buildFatalGate(err);
            unlockBoot();
        });
    }

    if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
    else boot();

    /* ---------------------------------------------------------------------
       Phiên Developer Playground (Dev Code)
       Tách khỏi Administrator: token riêng, hạn riêng, không gọi admin-actions.
       Chỉ token + hạn dùng nằm trong sessionStorage; mã không bao giờ lưu.
       ------------------------------------------------------------------ */
    function devSessionLocal() {
        var saved = null;
        try { saved = JSON.parse(global.sessionStorage.getItem(DEV_KEY) || 'null'); } catch (e) { }
        if (!saved || !saved.token) return null;
        var exp = new Date(saved.expiresAt).getTime();
        if (!isFinite(exp) || exp < now()) {
            try { global.sessionStorage.removeItem(DEV_KEY); } catch (e) { }
            return null;
        }
        return { token: saved.token, expiresAt: saved.expiresAt };
    }

    function announceDev() {
        try {
            var active = !!devSessionLocal();
            var admin = false;
            try { admin = !!(global.BKCloud && global.BKCloud.adminToken && global.BKCloud.adminToken()); } catch (e) { }
            global.dispatchEvent(new global.CustomEvent('bk:dev', {
                detail: { active: active, hasAdmin: admin }
            }));
        } catch (e) { }
    }

    function devTokenNow() {
        var s = devSessionLocal();
        return s ? s.token : null;
    }

    function saveDevSession(data) {
        if (!data || !data.token) throw new Error('Máy chủ không cấp được phiên Developer.');
        try {
            global.sessionStorage.setItem(DEV_KEY, JSON.stringify({
                token: data.token, expiresAt: data.expiresAt
            }));
        } catch (e) { }
        announceDev();
    }

    /* ---------------------------------------------------------------------
       API công khai
       ------------------------------------------------------------------ */
    global.BKCloud = {
        configured: function () { return !!(typeof CFG.configured === 'function' && CFG.configured()); },
        ready: ensureReady,
        state: function () {
            return {
                ready: S.ready, bound: S.bound, student: S.student,
                lastSyncAt: S.lastSyncAt, syncError: S.syncError ? S.syncError.message : null,
                announcements: S.announcements.length, changelog: S.changelog.length,
                notificationsUnread: unreadCount(),
                chatUnread: S.chatUnread,
                annLoading: S.annLoading, annError: S.annError,
                clLoading: S.clLoading, clError: S.clError,
                flags: S.flags, flagsLoaded: S.flagsLoaded, realtime: S.realtime,
                wnLimit: WN_LIMIT, wnExpanded: wnExpanded,
                devActive: !!devSessionLocal(),
                studentSyncAt: S.lastStudentAt,
                studentError: S.studentError ? S.studentError.message : null,
                profileServerAt: S.profileServerAt,
                profilePulled: S.profilePulled,
                profileDirty: S.profileDirty
            };
        },
        identity: function () { return S.student; },
        chatUnread: function () { return S.chatUnread; },
        refreshChatUnread: refreshChatUnread,
        setChatUnread: setChatUnread,
        changeStudent: changeStudent,
        syncNow: function () { return doSync(true); },
        syncStudent: syncStudent,
        /* Chat: gọi Edge Function chat-api và mở client để đăng ký realtime. */
        chatApi: function (body) { return api(CFG.functions.chat, body); },
        /* 8.0.0: Report Issue — cùng một Edge Function cho cả website. */
        reportApi: function (body) { return api(CFG.functions.report, body); },
        /* 8.3.0: Gamification — Reward Engine phía máy chủ (bk-gamification.js). */
        gamificationApi: function (body) { return api(CFG.functions.gamification, body); },
        /* 8.5.0: AI Tutor — mọi thao tác đi qua ai-tutor-api, không lộ khoá AI. */
        aiTutorApi: function (body) { return api(CFG.functions.aiTutor, body); },
        reportNotifications: function (force) { return loadReportNotes(force); },
        /* Tải tệp đính kèm vào thư mục của CHÍNH học sinh đang gắn.
           Bucket riêng tư; quyền ghi do RLS kiểm tra lại ở máy chủ. */
        reportUpload: function (file) {
            return ensureReady().then(function () { return client(); }).then(function (c) {
                var ident = S.student || cachedIdentity();
                if (!ident || !ident.id) throw new Error('Chưa gắn học sinh nên không tải được tệp.');
                var name = String((file && file.name) || 'tep');
                var ext = (name.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 5) || 'bin';
                var path = ident.id + '/' + Date.now().toString(36) + '-' +
                    Math.random().toString(36).slice(2, 8) + '.' + ext;
                return c.storage.from('report-attachments')
                    .upload(path, file, { upsert: false, contentType: (file && file.type) || undefined })
                    .then(function (res) {
                        if (res.error) throw new Error(res.error.message || 'Không tải được tệp.');
                        return path;
                    });
            });
        },
        /* 7.7.0: danh hiệu của chính học sinh (đọc danh mục + trang bị/gỡ). */
        studentProfile: function (body) { return api(CFG.functions.studentProfile, body); },
        /* 7.8.0: mật mã đăng nhập của chính học sinh (thay passkey). */
        loginCodeStatus: function () {
            return api(CFG.functions.studentProfile, { action: 'code' });
        },
        loginCodeSet: function (code, currentCode) {
            return api(CFG.functions.studentProfile, {
                action: 'code.set', code: code, code_confirm: code, current_code: currentCode || ''
            });
        },
        loginCodeRemove: function (currentCode) {
            return api(CFG.functions.studentProfile, {
                action: 'code.remove', current_code: currentCode || ''
            });
        },
        chatClient: function () {
            return ensureReady().then(function () { return client(); });
        },
        storagePublicUrl: function (bucket, path) {
            if (!CFG.url) return '';
            return String(CFG.url).replace(/\/$/, '') + '/storage/v1/object/public/' +
                encodeURIComponent(bucket) + '/' +
                String(path || '').split('/').map(encodeURIComponent).join('/');
        },
        openNotifications: openPanel,
        openChangelogHistory: openChangelogHistory,
        refresh: function () { return Promise.all([loadAnnouncements(), loadChangelog()]); },
        on: function (fn) { S.listeners.push(fn); return function () { S.listeners = S.listeners.filter(function (f) { return f !== fn; }); }; },

        /* Dùng cho Dev Dashboard (bk-devboard.js). */
        adminLogin: function (code, scope) {
            var wanted = scope === 'founder' ? 'founder' : 'admin';
            return api(CFG.functions.adminAuth, { code: code, scope: wanted }).then(function (data) {
                try {
                    global.sessionStorage.setItem(ADMIN_KEY, JSON.stringify({
                        token: data.token, expiresAt: data.expiresAt,
                        scope: data.scope === 'founder' ? 'founder' : wanted
                    }));
                } catch (e) { }
                return data;
            });
        },
        founderLogin: function (code) { return this.adminLogin(code, 'founder'); },
        adminScope: function () {
            var saved = null;
            try { saved = JSON.parse(global.sessionStorage.getItem(ADMIN_KEY) || 'null'); } catch (e) { }
            return saved && saved.token ? (saved.scope === 'founder' ? 'founder' : 'admin') : null;
        },
        founderToken: function () {
            return global.BKCloud.adminScope() === 'founder' ? global.BKCloud.adminToken() : null;
        },
        founderLogout: function () {
            try { global.sessionStorage.removeItem(ADMIN_KEY); } catch (e) { }
        },
        adminToken: function () {
            var saved = null;
            try { saved = JSON.parse(global.sessionStorage.getItem(ADMIN_KEY) || 'null'); } catch (e) { }
            if (!saved || !saved.token) return null;
            if (new Date(saved.expiresAt).getTime() < now()) {
                try { global.sessionStorage.removeItem(ADMIN_KEY); } catch (e) { }
                return null;
            }
            return saved.token;
        },
        adminLogout: function () {
            try { global.sessionStorage.removeItem(ADMIN_KEY); } catch (e) { }
        },

        /* Dev Code — xác minh ở Edge Function dev-auth, không lưu mã. */
        devLogin: function (code) {
            var fn = (CFG.functions && CFG.functions.devAuth) || 'dev-auth';
            return api(fn, { code: code }).then(function (data) {
                saveDevSession(data);
                return data;
            });
        },
        devSession: devSessionLocal,
        devToken: devTokenNow,
        devLogout: function () {
            try { global.sessionStorage.removeItem(DEV_KEY); } catch (e) { }
            announceDev();
        },
        adminAction: function (action, payload) {
            var token = global.BKCloud.adminToken();
            if (!token) return Promise.reject(new Error('Phiên quản trị đã hết hạn. Vui lòng nhập lại Dev Code.'));
            return api(CFG.functions.adminActions, Object.assign({ action: action }, payload || {}), {
                'x-admin-token': token
            });
        },
        /* 8.3.0: quản trị Gamification — cùng phiên quản trị, Edge Function riêng. */
        gamificationAdmin: function (action, payload) {
            var token = global.BKCloud.adminToken();
            if (!token) return Promise.reject(new Error('Phiên quản trị đã hết hạn. Vui lòng nhập lại Dev Code.'));
            return api(CFG.functions.gamification, Object.assign({ action: action }, payload || {}), {
                'x-admin-token': token
            });
        },
        importStudents: function (text) {
            var token = global.BKCloud.adminToken();
            if (!token) return Promise.reject(new Error('Phiên quản trị đã hết hạn.'));
            return api(CFG.functions.importStudents, { text: text }, { 'x-admin-token': token });
        }
    };

    /* Cho các lớp tải trước bk-cloud (bk-dev, bk-shell) biết trạng thái Dev
       ngay khi API sẵn sàng, không cần chờ người dùng thao tác. */
    announceDev();
})(typeof window !== 'undefined' ? window : this);
