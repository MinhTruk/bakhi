/* =========================================================================
   Bá Khí — bk-founder-about.js (9.3.0)
   Founder Dashboard → tab "All About Me".

   Quản lý nội dung Cosmic Chain ở /aboutme/:
   danh sách, thêm/sửa/xoá/nhân bản, xuất bản, sắp xếp bằng kéo-thả, media
   nhiều tệp, xem trước. Mọi thao tác gọi BKCloud.adminAction → admin-actions
   (máy chủ kiểm tra phiên Founder). Không đọc/ghi Supabase trực tiếp.
   ========================================================================= */
(function (global) {
    'use strict';

    var D = global.document;
    if (!D) return;

    var MAX_MEDIA = 12;
    var TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml', 'video/mp4', 'video/webm'];
    var S = { items: [], view: [], editing: null, draft: null, uploading: false, dragId: '' };

    function h(tag, cls, text) {
        var n = D.createElement(tag);
        if (cls) n.className = cls;
        if (text != null) n.textContent = String(text);
        return n;
    }
    function icon(name) {
        var i = h('i', 'fa-solid ' + name);
        i.setAttribute('aria-hidden', 'true');
        return i;
    }
    function btn(label, cls, onClick, iconName) {
        var b = h('button', 'bkc-btn ' + (cls || ''));
        b.type = 'button';
        if (iconName) b.appendChild(icon(iconName));
        b.appendChild(D.createTextNode(label));
        b.addEventListener('click', onClick);
        return b;
    }
    function api(action, payload) {
        if (!global.BKCloud || typeof global.BKCloud.adminAction !== 'function') {
            return Promise.reject(new Error('Chưa tải được lớp Supabase. Hãy tải lại trang.'));
        }
        return global.BKCloud.adminAction(action, payload || {});
    }
    function toast(msg, kind) {
        try { if (global.BK && BK.ui && BK.ui.toast) return BK.ui.toast(msg, kind || 'info'); } catch (e) { }
        if (kind === 'error') global.console.warn(msg);
    }
    function confirmBox(opts) {
        if (global.BK && BK.ui && BK.ui.confirm) return BK.ui.confirm(opts);
        return Promise.resolve(global.confirm(opts.title + '\n\n' + (opts.message || '')));
    }
    function str(v, max) { return String(v == null ? '' : v).trim().slice(0, max); }

    /* Mở bản xem trước trong chính cảnh 3D của /aboutme/.
       sessionStorage được trình duyệt sao chép sang tab mới cùng origin. */
    function openPreview(mode, list) {
        if (!list || !list.length) { toast('Chưa có ngôi sao nào để xem trước.', 'error'); return; }
        var s = global.sessionStorage;
        if (s) {
            try { s.setItem('bakhiAboutPreview.v1', JSON.stringify(list)); }
            catch (e) { toast('Không lưu được bản xem trước.', 'error'); return; }
        }
        var url = '../aboutme/?preview=1&mode=' + mode;
        if (mode === 'hole') url += '&star=1';
        global.open(url, '_blank', 'noopener');
    }

    /* ------------------------------------------------------------- Render */
    function render(pane) {
        pane.textContent = '';
        var root = h('section', 'bkaa');
        root.appendChild(h('h2', 'bkaa-title', 'All About Me'));
        root.appendChild(h('p', 'bkaa-sub',
            'Mỗi ngôi sao là một mảnh ghép trong Cosmic Chain ở /aboutme/. Chỉ Founder quản lý được; ' +
            'khách chỉ thấy các ngôi sao đã xuất bản.'));

        var actions = h('div', 'bkaa-actions');
        var add = btn('+ Add new star', 'bkc-btn-primary', function () { startEdit(null); }, 'fa-plus');
        add.classList.add('bkaa-add');
        actions.appendChild(add);
        actions.appendChild(btn('Hành trình 3D', 'bkc-btn-ghost', function () {
            openPreview('journey', S.items);
        }, 'fa-route'));
        actions.appendChild(btn('Hố đen 3D', 'bkc-btn-ghost', function () {
            openPreview('hole', S.items);
        }, 'fa-circle-half-stroke'));
        var stats = h('div', 'bkaa-stats');
        actions.appendChild(stats);
        root.appendChild(actions);

        var toolbar = h('div', 'bkaa-toolbar');
        var search = h('input', 'bkc-input');
        search.type = 'search';
        search.placeholder = 'Tìm theo tiêu đề, mô tả, thẻ…';
        search.setAttribute('aria-label', 'Tìm ngôi sao');
        search.addEventListener('input', function () { paintList(); });
        var filter = h('select', 'bkc-input');
        [['all', 'Tất cả trạng thái'], ['published', 'Đã xuất bản'], ['draft', 'Bản nháp']]
            .forEach(function (o) { var op = h('option', null, o[1]); op.value = o[0]; filter.appendChild(op); });
        filter.addEventListener('change', paintList);
        var reload = btn('Tải lại', 'bkc-btn-ghost', function () { load(true); }, 'fa-rotate');
        toolbar.appendChild(search);
        toolbar.appendChild(filter);
        toolbar.appendChild(reload);
        root.appendChild(toolbar);

        var body = h('div', 'bkaa-body');
        var listHost = h('div', 'bkaa-list');
        var editorHost = h('div', 'bkaa-editor');
        editorHost.hidden = true;
        body.appendChild(listHost);
        body.appendChild(editorHost);
        root.appendChild(body);
        pane.appendChild(root);

        S.el = { stats: stats, list: listHost, editor: editorHost, search: search, filter: filter, root: root };
        renderStats();
        load(false);
    }

    function load(showToast) {
        if (!S.el) return;
        S.el.list.textContent = '';
        S.el.list.appendChild(h('p', 'bkaa-empty', 'Đang tải ngôi sao…'));
        api('about.list').then(function (res) {
            S.items = (res.entries || []).map(function (e) {
                return {
                    id: String(e.id), title: String(e.title || ''), category: String(e.category || ''),
                    subtitle: String(e.subtitle || ''), summary: String(e.summary || ''),
                    body: String(e.body || ''), tags: Array.isArray(e.tags) ? e.tags : [],
                    status: e.status === 'published' ? 'published' : 'draft',
                    sort_order: Number(e.sort_order) || 0,
                    star_size: Number(e.star_size) || 1, glow: Number(e.glow) || 1,
                    accent: String(e.accent || ''),
                    media: Array.isArray(e.media) ? e.media : []
                };
            }).sort(function (a, b) { return a.sort_order - b.sort_order; });
            renderStats();
            paintList();
            if (showToast) toast('Đã tải lại danh sách.', 'info');
        }).catch(function (err) {
            S.el.list.textContent = '';
            S.el.list.appendChild(h('p', 'bkaa-empty is-error', err.message || 'Không tải được nội dung.'));
        });
    }

    function renderStats() {
        if (!S.el) return;
        var total = S.items.length;
        var pub = S.items.filter(function (e) { return e.status === 'published'; }).length;
        var draft = total - pub;
        var media = S.items.reduce(function (n, e) { return n + (e.media ? e.media.length : 0); }, 0);
        S.el.stats.textContent = '';
        [['Tổng ngôi sao', total], ['Đã xuất bản', pub], ['Bản nháp', draft], ['Tệp media', media]]
            .forEach(function (s) {
                var cell = h('div', 'bkaa-stat');
                cell.appendChild(h('b', 'bkaa-stat-value', s[1]));
                cell.appendChild(h('span', 'bkaa-stat-label', s[0]));
                S.el.stats.appendChild(cell);
            });
    }

    function paintList() {
        if (!S.el) return;
        var q = S.el.search.value.trim().toLowerCase();
        var status = S.el.filter.value;
        S.view = S.items.filter(function (e) {
            if (status !== 'all' && e.status !== status) return false;
            if (!q) return true;
            return [e.title, e.category, e.summary, e.body, (e.tags || []).join(' ')]
                .join(' ').toLowerCase().indexOf(q) > -1;
        });
        var host = S.el.list;
        host.textContent = '';
        if (!S.view.length) {
            host.appendChild(h('p', 'bkaa-empty',
                S.items.length ? 'Không có ngôi sao nào khớp bộ lọc.' : 'Chưa có ngôi sao. Bấm “+ Add new star” để bắt đầu.'));
            return;
        }
        S.view.forEach(function (entry) {
            host.appendChild(card(entry));
        });
    }

    function card(entry) {
        var row = h('article', 'bkaa-card');
        row.draggable = true;
        row.setAttribute('data-id', entry.id);
        row.addEventListener('dragstart', function (e) {
            S.dragId = entry.id;
            row.classList.add('is-dragging');
            try { e.dataTransfer.setData('text/plain', entry.id); e.dataTransfer.effectAllowed = 'move'; } catch (err) { }
        });
        row.addEventListener('dragend', function () { row.classList.remove('is-dragging'); S.dragId = ''; });
        row.addEventListener('dragover', function (e) { e.preventDefault(); row.classList.add('is-over'); });
        row.addEventListener('dragleave', function () { row.classList.remove('is-over'); });
        row.addEventListener('drop', function (e) {
            e.preventDefault();
            row.classList.remove('is-over');
            var from = S.dragId || (e.dataTransfer && e.dataTransfer.getData('text/plain'));
            if (from && from !== entry.id) moveTo(from, entry.id);
        });

        var handle = h('span', 'bkaa-grip');
        handle.setAttribute('aria-hidden', 'true');
        handle.appendChild(icon('fa-grip-vertical'));
        row.appendChild(handle);

        var main = h('div', 'bkaa-card-main');
        var top = h('div', 'bkaa-card-top');
        top.appendChild(h('span', 'bkaa-card-cat', entry.category || 'Chưa phân loại'));
        var pill = h('span', 'bkc-pill ' + (entry.status === 'published' ? 'is-ok' : 'is-off'),
            entry.status === 'published' ? 'Đã xuất bản' : 'Bản nháp');
        top.appendChild(pill);
        main.appendChild(top);
        main.appendChild(h('h3', 'bkaa-card-title', entry.title || '(chưa có tiêu đề)'));
        if (entry.summary) main.appendChild(h('p', 'bkaa-card-summary', entry.summary));
        var meta = h('p', 'bkaa-card-meta',
            (entry.media ? entry.media.length : 0) + ' media · ' +
            (entry.tags && entry.tags.length ? entry.tags.slice(0, 4).join(' · ') : 'không thẻ'));
        main.appendChild(meta);
        row.appendChild(main);

        var acts = h('div', 'bkaa-card-actions');
        acts.appendChild(btn('Sửa', 'bkc-btn-ghost bkc-btn-xs', function () { startEdit(entry); }, 'fa-pen'));
        acts.appendChild(btn(entry.status === 'published' ? 'Ẩn' : 'Đăng', 'bkc-btn-ghost bkc-btn-xs',
            function () { togglePublish(entry); }, entry.status === 'published' ? 'fa-eye-slash' : 'fa-eye'));
        acts.appendChild(btn('Nhân bản', 'bkc-btn-ghost bkc-btn-xs', function () { duplicate(entry); }, 'fa-copy'));
        acts.appendChild(btn('Xoá', 'bkc-btn-danger bkc-btn-xs', function () { remove(entry); }, 'fa-trash'));
        row.appendChild(acts);
        return row;
    }

    function moveTo(fromId, toId) {
        var from = S.items.findIndex(function (e) { return e.id === fromId; });
        var to = S.items.findIndex(function (e) { return e.id === toId; });
        if (from < 0 || to < 0) return;
        var moved = S.items.splice(from, 1)[0];
        S.items.splice(to, 0, moved);
        S.items.forEach(function (e, i) { e.sort_order = (i + 1) * 10; });
        paintList();
        api('about.reorder', { ids: S.items.map(function (e) { return e.id; }) })
            .then(function () { toast('Đã lưu thứ tự ngôi sao.', 'success'); })
            .catch(function (err) {
                toast(err.message || 'Không lưu được thứ tự.', 'error');
                load(false);
            });
    }

    function togglePublish(entry) {
        api('about.save', {
            entry: Object.assign({}, entry, { status: entry.status === 'published' ? 'draft' : 'published' })
        }).then(function () {
            entry.status = entry.status === 'published' ? 'draft' : 'published';
            renderStats();
            paintList();
            toast(entry.status === 'published' ? 'Đã xuất bản ngôi sao.' : 'Đã chuyển về bản nháp.', 'success');
        }).catch(function (err) { toast(err.message || 'Không đổi được trạng thái.', 'error'); });
    }

    function duplicate(entry) {
        var copy = {
            title: (entry.title + ' (bản sao)').slice(0, 120),
            category: entry.category, subtitle: entry.subtitle, summary: entry.summary,
            body: entry.body, tags: entry.tags, status: 'draft',
            star_size: entry.star_size, glow: entry.glow, accent: entry.accent,
            media: entry.media
        };
        api('about.save', { entry: copy }).then(function () {
            toast('Đã tạo bản sao ở trạng thái nháp.', 'success');
            load(false);
            if (S.el) S.el.editor.hidden = true;
        }).catch(function (err) { toast(err.message || 'Không nhân bản được.', 'error'); });
    }

    function remove(entry) {
        confirmBox({
            title: 'Xoá ngôi sao?',
            message: '“' + entry.title + '” và media riêng của nó sẽ bị xoá khỏi Cosmic Chain. ' +
                'Không thể hoàn tác. Media của ngôi sao khác không bị ảnh hưởng.',
            ok: 'Xoá', danger: true
        }).then(function (yes) {
            if (!yes) return;
            api('about.delete', { id: entry.id }).then(function () {
                toast('Đã xoá ngôi sao.', 'success');
                if (S.draft && S.draft.id === entry.id) closeEditor();
                load(false);
            }).catch(function (err) { toast(err.message || 'Không xoá được.', 'error'); });
        });
    }

    /* ------------------------------------------------------------- Editor */
    function startEdit(entry) {
        if (!S.el) return;
        S.editing = entry ? entry.id : '';
        S.draft = entry ? JSON.parse(JSON.stringify(entry)) : {
            id: '', title: '', category: 'Giới thiệu', subtitle: '', summary: '', body: '',
            tags: [], status: 'draft', star_size: 1, glow: 1, accent: '', media: []
        };
        paintEditor();
        S.el.editor.hidden = false;
        if (global.innerWidth < 1100) {
            try { S.el.editor.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { }
        }
    }

    function closeEditor() {
        if (!S.el) return;
        S.el.editor.hidden = true;
        S.el.editor.textContent = '';
        S.editing = null;
        S.draft = null;
    }

    function field(label, node, hint) {
        var wrap = h('label', 'bkaa-field');
        wrap.appendChild(h('span', 'bkaa-label', label));
        wrap.appendChild(node);
        if (hint) wrap.appendChild(h('span', 'bkaa-hint', hint));
        return wrap;
    }

    function paintEditor() {
        var host = S.el.editor;
        host.textContent = '';
        var draft = S.draft;
        var form = h('form', 'bkaa-form');

        var head = h('div', 'bkaa-editor-head');
        head.appendChild(h('h3', 'bkaa-editor-title', S.editing ? 'Sửa ngôi sao' : 'Ngôi sao mới'));
        head.appendChild(btn('Đóng', 'bkc-btn-ghost bkc-btn-xs', closeEditor, 'fa-xmark'));
        form.appendChild(head);

        var title = h('input', 'bkc-input');
        title.required = true; title.maxLength = 120; title.value = draft.title;
        title.placeholder = 'Ví dụ: Mình bắt đầu Bá Khí như thế nào';
        form.appendChild(field('Tiêu đề *', title));

        var row = h('div', 'bkaa-row');
        var cat = h('input', 'bkc-input');
        cat.maxLength = 60; cat.value = draft.category; cat.placeholder = 'Giới thiệu';
        row.appendChild(field('Danh mục', cat));
        var status = h('select', 'bkc-input');
        [['draft', 'Bản nháp'], ['published', 'Xuất bản']].forEach(function (o) {
            var op = h('option', null, o[1]); op.value = o[0]; status.appendChild(op);
        });
        status.value = draft.status;
        row.appendChild(field('Trạng thái', status));
        form.appendChild(row);

        var subtitle = h('input', 'bkc-input');
        subtitle.maxLength = 160; subtitle.value = draft.subtitle;
        form.appendChild(field('Phụ đề', subtitle, 'Một dòng ngắn dưới tiêu đề.'));

        var summary = h('textarea', 'bkc-input');
        summary.rows = 3; summary.maxLength = 400; summary.value = draft.summary;
        form.appendChild(field('Mô tả ngắn', summary, 'Hiện trước phần thân, trong khung gõ chữ.'));

        var body = h('textarea', 'bkc-input bkaa-body-input');
        body.rows = 10; body.maxLength = 20000; body.value = draft.body;
        form.appendChild(field('Nội dung đầy đủ', body, 'Xuống dòng được giữ nguyên. Tối đa 20.000 ký tự.'));

        var tags = h('input', 'bkc-input');
        tags.value = (draft.tags || []).join(', ');
        form.appendChild(field('Thẻ', tags, 'Phân cách bằng dấu phẩy. Tối đa 12 thẻ.'));

        var look = h('div', 'bkaa-row bkaa-row-3');
        var size = h('input', 'bkc-range');
        size.type = 'range'; size.min = '.5'; size.max = '2'; size.step = '.1'; size.value = draft.star_size;
        var sizeVal = h('span', 'bkaa-range-val', Number(draft.star_size).toFixed(1) + '×');
        size.addEventListener('input', function () { sizeVal.textContent = Number(size.value).toFixed(1) + '×'; });
        var sizeWrap = h('div', 'bkaa-range');
        sizeWrap.appendChild(size); sizeWrap.appendChild(sizeVal);
        look.appendChild(field('Cỡ sao', sizeWrap));

        var glow = h('input', 'bkc-range');
        glow.type = 'range'; glow.min = '0'; glow.max = '2'; glow.step = '.1'; glow.value = draft.glow;
        var glowVal = h('span', 'bkaa-range-val', Number(draft.glow).toFixed(1));
        glow.addEventListener('input', function () { glowVal.textContent = Number(glow.value).toFixed(1); });
        var glowWrap = h('div', 'bkaa-range');
        glowWrap.appendChild(glow); glowWrap.appendChild(glowVal);
        look.appendChild(field('Độ sáng', glowWrap));

        var accent = h('input', 'bkaa-color');
        accent.type = 'color'; accent.value = /^#[0-9a-f]{6}$/i.test(draft.accent) ? draft.accent : '#f3c6cf';
        look.appendChild(field('Màu nhấn', accent));
        form.appendChild(look);

        var mediaHost = h('div', 'bkaa-media');
        var drop = h('div', 'bkaa-drop');
        drop.appendChild(h('b', null, 'Kéo tệp vào đây hoặc bấm để chọn'));
        drop.appendChild(h('span', null, 'PNG, JPG, WebP, GIF, SVG, MP4, WebM · tối đa 15 MB/tệp · 12 tệp'));
        var fileInput = h('input');
        fileInput.type = 'file'; fileInput.multiple = true;
        fileInput.accept = TYPES.join(',');
        fileInput.className = 'bkaa-file';
        drop.appendChild(fileInput);
        drop.addEventListener('click', function (e) { if (e.target !== fileInput) fileInput.click(); });
        ['dragenter', 'dragover'].forEach(function (t) {
            drop.addEventListener(t, function (e) { e.preventDefault(); drop.classList.add('is-over'); });
        });
        ['dragleave', 'drop'].forEach(function (t) {
            drop.addEventListener(t, function (e) { e.preventDefault(); drop.classList.remove('is-over'); });
        });
        drop.addEventListener('drop', function (e) {
            if (e.dataTransfer && e.dataTransfer.files) uploadFiles(e.dataTransfer.files);
        });
        fileInput.addEventListener('change', function () { uploadFiles(fileInput.files); });
        mediaHost.appendChild(drop);
        var statusLine = h('p', 'bkaa-upload', '');
        mediaHost.appendChild(statusLine);
        form.appendChild(field('Media', mediaHost));

        var mediaList = h('div', 'bkaa-media-list');
        mediaHost.appendChild(mediaList);
        paintMediaList(mediaList);

        function uploadFiles(files) {
            var list = Array.prototype.slice.call(files || []).slice(0, MAX_MEDIA - draft.media.length);
            if (!list.length) {
                toast('Đã đủ ' + MAX_MEDIA + ' tệp cho ngôi sao này.', 'error');
                return;
            }
            if (S.uploading) return;
            S.uploading = true;
            statusLine.textContent = 'Đang tải 0/' + list.length + '…';
            var done = 0;
            (function next() {
                var file = list[done];
                if (!file) {
                    S.uploading = false;
                    statusLine.textContent = 'Đã thêm ' + done + ' tệp.';
                    paintMediaList(mediaList);
                    fileInput.value = '';
                    return;
                }
                if (TYPES.indexOf(file.type) < 0) {
                    toast('Bỏ qua “' + file.name + '”: định dạng không hỗ trợ.', 'error');
                    done++; return next();
                }
                if (file.size > 15728640) {
                    toast('Bỏ qua “' + file.name + '”: lớn hơn 15 MB.', 'error');
                    done++; return next();
                }
                api('about.media.sign', {
                    filename: file.name, content_type: file.type, size: file.size
                }).then(function (sign) {
                    var put = fetch(sign.signedUrl, {
                        method: 'PUT',
                        headers: { 'content-type': file.type, 'x-upsert': 'false' },
                        body: file
                    });
                    return put.then(function (res) {
                        if (!res.ok) throw new Error('Tải tệp thất bại (HTTP ' + res.status + ').');
                        return dimensions(file).then(function (dim) {
                            draft.media.push({
                                kind: file.type.indexOf('video/') === 0 ? 'video' : 'image',
                                path: sign.path,
                                url: sign.publicUrl,
                                width: dim.w, height: dim.h,
                                alt: draft.title || file.name,
                                caption: ''
                            });
                        });
                    });
                }).then(function () {
                    done++;
                    statusLine.textContent = 'Đang tải ' + done + '/' + list.length + '…';
                    paintMediaList(mediaList);
                    next();
                }).catch(function (err) {
                    toast(err.message || 'Tải tệp thất bại.', 'error');
                    done++; next();
                });
            })();
        }
        paintMediaList(mediaList);

        var footer = h('div', 'bkaa-editor-foot');
        footer.appendChild(btn('Huỷ', 'bkc-btn-ghost', closeEditor));
        var preview = btn('Xem trước 3D', 'bkc-btn-ghost', function () {
            collect();
            openPreview('hole', [draft]);
        }, 'fa-eye');
        footer.appendChild(preview);
        var save = btn(S.editing ? 'Lưu thay đổi' : 'Tạo ngôi sao', 'bkc-btn-primary', function (e) {
            e.preventDefault();
            saveDraft();
        }, 'fa-floppy-disk');
        save.type = 'button';
        footer.appendChild(save);
        form.appendChild(footer);
        form.addEventListener('submit', function (e) { e.preventDefault(); saveDraft(); });

        host.appendChild(form);

        function collect() {
            draft.title = str(title.value, 120);
            draft.category = str(cat.value, 60) || 'Giới thiệu';
            draft.status = status.value === 'published' ? 'published' : 'draft';
            draft.subtitle = str(subtitle.value, 160);
            draft.summary = str(summary.value, 400);
            draft.body = str(body.value, 20000);
            draft.tags = tags.value.split(',').map(function (t) { return str(t, 24); }).filter(Boolean).slice(0, 12);
            draft.star_size = Number(size.value) || 1;
            draft.glow = Number(glow.value) || 1;
            draft.accent = accent.value === '#f3c6cf' && !draft.accent ? '' : accent.value;
        }

        function saveDraft() {
            if (S.uploading) { toast('Đợi tải tệp xong đã.', 'error'); return; }
            collect();
            if (!draft.title) { title.focus(); toast('Cần nhập tiêu đề.', 'error'); return; }
            var payload = {
                id: draft.id || undefined, title: draft.title, category: draft.category,
                subtitle: draft.subtitle, summary: draft.summary, body: draft.body,
                tags: draft.tags, status: draft.status, star_size: draft.star_size,
                glow: draft.glow, accent: draft.accent, media: draft.media
            };
            api('about.save', { entry: payload }).then(function () {
                toast(S.editing ? 'Đã lưu ngôi sao.' : 'Đã tạo ngôi sao.', 'success');
                closeEditor();
                load(false);
            }).catch(function (err) { toast(err.message || 'Không lưu được.', 'error'); });
        }

        function paintMediaList(listHost) {
            listHost.textContent = '';
            if (!draft.media.length) return;
            draft.media.forEach(function (m, i) {
                var item = h('div', 'bkaa-media-item');
                if (m.kind === 'video') {
                    var v = h('video');
                    v.src = m.url; v.muted = true; v.preload = 'metadata';
                    item.appendChild(v);
                } else {
                    var img = h('img');
                    img.src = m.url; img.alt = m.alt || '';
                    img.loading = 'lazy';
                    item.appendChild(img);
                }
                var meta = h('div', 'bkaa-media-meta');
                meta.appendChild(h('span', null, m.kind === 'video' ? 'Video' : 'Ảnh'));
                var caption = h('input', 'bkc-input bkc-input-sm');
                caption.value = m.caption || '';
                caption.placeholder = 'Chú thích';
                caption.addEventListener('input', function () { m.caption = str(caption.value, 300); });
                meta.appendChild(caption);
                item.appendChild(meta);
                var del = btn('Bỏ', 'bkc-btn-ghost bkc-btn-xs', function () {
                    draft.media.splice(i, 1);
                    paintMediaList(listHost);
                }, 'fa-xmark');
                item.appendChild(del);
                listHost.appendChild(item);
            });
        }
    }

    function dimensions(file) {
        return new Promise(function (resolve) {
            var url = URL.createObjectURL(file);
            if (file.type.indexOf('video/') === 0) {
                var v = D.createElement('video');
                v.preload = 'metadata';
                v.onloadedmetadata = function () {
                    resolve({ w: v.videoWidth || 0, h: v.videoHeight || 0 });
                    URL.revokeObjectURL(url);
                };
                v.onerror = function () { resolve({ w: 0, h: 0 }); URL.revokeObjectURL(url); };
                v.src = url;
            } else {
                var img = new Image();
                img.onload = function () {
                    resolve({ w: img.naturalWidth || 0, h: img.naturalHeight || 0 });
                    URL.revokeObjectURL(url);
                };
                img.onerror = function () { resolve({ w: 0, h: 0 }); URL.revokeObjectURL(url); };
                img.src = url;
            }
        });
    }

    global.BKAboutAdmin = { render: render };
})(typeof window !== 'undefined' ? window : this);
