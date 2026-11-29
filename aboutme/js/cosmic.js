/* =========================================================================
   Bá Khí — aboutme/js/cosmic.js (9.3.0)
   Cosmic Chain: hành trình chuỗi sao → hố đen → vũ trụ thông tin.

   Dữ liệu: Supabase bảng about_entries (chỉ published) hoặc bản xem trước
   trong sessionStorage do Founder Dashboard đặt (/?preview=1).

   Không thư viện, không WebGL. Một listener scroll + một rAF, hình học tính
   lại khi resize, media tải lười bằng IntersectionObserver.
   ========================================================================= */
(function (global) {
    'use strict';

    var D = global.document;
    if (!D) return;

    var NS = 'http://www.w3.org/2000/svg';
    var PREVIEW_KEY = 'bakhiAboutPreview.v1';
    var reduceQuery = global.matchMedia ? global.matchMedia('(prefers-reduced-motion: reduce)') : null;

    var dom = {};
    var S = {
        entries: [],
        points: [],
        worldW: 0,
        worldH: 0,
        pathLen: 0,
        active: -1,
        typed: {},
        typing: null,
        mediaToken: 0,
        holeReady: false,
        holeOpen: false,
        collapsing: false,
        preview: false,
        raf: 0,
        resizeTimer: 0,
        dust: [],
        lowPerf: false
    };

    function $(id) { return D.getElementById(id); }
    function el(tag, cls, text) {
        var n = D.createElement(tag);
        if (cls) n.className = cls;
        if (text != null) n.textContent = String(text);
        return n;
    }
    function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
    function reduced() {
        return !!((reduceQuery && reduceQuery.matches) || S.lowPerf);
    }
    function store() {
        try { return global.sessionStorage; } catch (e) { return null; }
    }

    /* ------------------------------------------------------------ Dữ liệu */
    function supabaseConfig() {
        var c = global.BK_SUPABASE || {};
        var url = String(c.url || '').replace(/\/+$/, '');
        var key = String(c.key || '');
        return url && key ? { url: url, key: key } : null;
    }

    function normalize(row) {
        var media = Array.isArray(row.media) ? row.media : [];
        return {
            id: String(row.id || ''),
            title: String(row.title || 'Không tên'),
            category: String(row.category || ''),
            subtitle: String(row.subtitle || ''),
            summary: String(row.summary || ''),
            body: String(row.body || ''),
            tags: Array.isArray(row.tags) ? row.tags.map(String) : [],
            accent: /^#[0-9a-fA-F]{6}$/.test(String(row.accent || '')) ? String(row.accent) : '',
            star_size: clamp(Number(row.star_size) || 1, .5, 2),
            glow: clamp(Number(row.glow) || 1, 0, 2),
            media: media.map(function (m) {
                return {
                    kind: m && m.kind === 'video' ? 'video' : 'image',
                    path: String((m && m.path) || ''),
                    url: String((m && m.url) || ''),
                    alt: String((m && m.alt) || ''),
                    caption: String((m && m.caption) || ''),
                    width: Number(m && m.width) || 0,
                    height: Number(m && m.height) || 0
                };
            }).filter(function (m) { return /^https:\/\//.test(m.url); })
        };
    }

    function loadEntries() {
        var params = new URLSearchParams(global.location.search || '');
        if (params.get('preview') === '1') {
            var s = store();
            var raw = s ? s.getItem(PREVIEW_KEY) : '';
            if (raw) {
                try {
                    var list = JSON.parse(raw);
                    if (Array.isArray(list) && list.length) {
                        S.preview = true;
                        return Promise.resolve(list.map(normalize));
                    }
                } catch (e) { }
            }
        }
        var cfg = supabaseConfig();
        if (!cfg) return Promise.reject(new Error('Thiếu cấu hình Supabase.'));
        var fields = 'id,title,category,subtitle,summary,body,tags,status,sort_order,star_size,glow,accent,media';
        var url = cfg.url + '/rest/v1/about_entries?select=' + encodeURIComponent(fields) +
            '&status=eq.published&order=sort_order.asc,created_at.asc';
        return fetch(url, {
            headers: { apikey: cfg.key, Authorization: 'Bearer ' + cfg.key },
            cache: 'no-store'
        }).then(function (res) {
            if (!res.ok) throw new Error('Không tải được nội dung (HTTP ' + res.status + ').');
            return res.json();
        }).then(function (rows) {
            return (Array.isArray(rows) ? rows : []).map(normalize);
        });
    }

    /* -------------------------------------------------------------- Layout */
    function smoothPath(p) {
        if (!p.length) return '';
        if (p.length === 1) return 'M' + p[0].x + ' ' + p[0].y;
        var d = 'M' + p[0].x.toFixed(2) + ' ' + p[0].y.toFixed(2);
        for (var i = 0; i < p.length - 1; i++) {
            var p0 = p[i - 1] || p[i];
            var p1 = p[i];
            var p2 = p[i + 1];
            var p3 = p[i + 2] || p2;
            var c1x = p1.x + (p2.x - p0.x) / 6;
            var c1y = p1.y + (p2.y - p0.y) / 6;
            var c2x = p2.x - (p3.x - p1.x) / 6;
            var c2y = p2.y - (p3.y - p1.y) / 6;
            d += ' C' + c1x.toFixed(2) + ' ' + c1y.toFixed(2) + ',' +
                c2x.toFixed(2) + ' ' + c2y.toFixed(2) + ',' +
                p2.x.toFixed(2) + ' ' + p2.y.toFixed(2);
        }
        return d;
    }

    function layout() {
        var vw = Math.max(320, global.innerWidth || 360);
        var vh = Math.max(480, global.innerHeight || 640);
        var n = S.entries.length;
        S.worldW = vw;
        S.worldH = Math.max(Math.round(vh * 1.7), 560 + n * 320);
        S.lowPerf = D.documentElement.getAttribute('data-bk-perf') === 'low';

        var W = vw;
        var H = S.worldH;
        var pad = Math.min(80, W * .1);
        var span = W - pad * 2;
        var anchors = [
            { x: pad, y: 128 },
            { x: pad + span * .58, y: 128 },
            { x: pad + span * .98, y: H * .30 },
            { x: pad + span * .88, y: H * .44 },
            { x: pad + span * .16, y: H * .55 },
            { x: pad + span * .16, y: H - 170 }
        ];

        dom.svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
        dom.svg.setAttribute('width', W);
        dom.svg.setAttribute('height', H);
        dom.travel.style.width = W + 'px';
        dom.travel.style.height = H + 'px';
        dom.scroll.style.height = H + 'px';

        var d = smoothPath(anchors);
        dom.path.setAttribute('d', d);
        dom.pathGlow.setAttribute('d', d);
        if (dom.pathBase) dom.pathBase.setAttribute('d', d);
        S.pathLen = dom.path.getTotalLength();

        var count = n;
        S.points = [];
        for (var i = 0; i < count; i++) {
            var t = count === 1 ? .32 : i / (count - 1);
            var pt = dom.path.getPointAtLength(S.pathLen * t);
            S.points.push({ x: pt.x, y: pt.y, t: t });
        }

        dom.stars.textContent = '';
        S.entries.forEach(function (entry, idx) {
            var p = S.points[idx];
            var b = el('button', 'bkc-star');
            b.type = 'button';
            b.style.left = p.x + 'px';
            b.style.top = p.y + 'px';
            b.style.width = b.style.height = Math.round(64 * entry.star_size) + 'px';
            b.style.margin = Math.round(-32 * entry.star_size) + 'px 0 0 ' + Math.round(-32 * entry.star_size) + 'px';
            b.setAttribute('aria-label', 'Ngôi sao ' + (idx + 1) + ': ' + entry.title);
            b.setAttribute('data-idx', String(idx));
            b.appendChild(el('span', 'bkc-star-orb'));
            b.appendChild(el('span', 'bkc-star-core'));
            if (entry.accent) {
                b.querySelector('.bkc-star-orb').style.background =
                    'radial-gradient(circle at 50% 50%, #fff 0 12%, ' + entry.accent +
                    '55 26%, transparent 72%)';
            }
            b.addEventListener('click', function () { openEntry(idx, true); });
            b.querySelector('.bkc-star-orb').style.opacity =
                String(clamp(.45 + entry.glow * .28, .35, 1));
            b.querySelector('.bkc-star-core').style.boxShadow =
                '0 0 ' + Math.round(6 + entry.glow * 10) + 'px rgba(255,255,255,.95), 0 0 ' +
                Math.round(20 + entry.glow * 22) + 'px rgba(255,214,224,.7)';
            dom.stars.appendChild(b);
        });

        buildDust(W, H);
        buildDock();
        if (S.holeReady) buildOrbit();
        paintScroll();
    }

    function buildDust(W, H) {
        dom.dust.textContent = '';
        var count = S.lowPerf ? 10 : (W < 700 ? 18 : 30);
        for (var i = 0; i < count; i++) {
            var t = (i + .5) / count;
            var pt = dom.path.getPointAtLength(S.pathLen * t);
            var off = ((i % 5) - 2) * (i % 2 ? 26 : -18);
            var c = D.createElementNS(NS, 'circle');
            c.setAttribute('cx', String(pt.x + off));
            c.setAttribute('cy', String(pt.y + (((i * 37) % 90) - 45)));
            c.setAttribute('r', String(i % 4 === 0 ? 1.25 : .8));
            c.setAttribute('class', 'bkc-dust-dot' + (i % 3 === 0 ? ' is-dim' : ''));
            dom.dust.appendChild(c);
        }
    }

    function buildDock() {
        dom.dock.textContent = '';
        S.entries.forEach(function (entry, idx) {
            var b = el('button', 'bkc-dot', idx + 1 < 10 ? '0' + (idx + 1) : String(idx + 1));
            b.type = 'button';
            b.title = entry.title;
            b.setAttribute('aria-label', 'Tới ngôi sao ' + (idx + 1) + ': ' + entry.title);
            b.addEventListener('click', function () {
                closeHole();
                var max = Math.max(1, S.worldH - global.innerHeight);
                global.scrollTo({ top: S.points[idx].t * max, behavior: reduced() ? 'auto' : 'smooth' });
                openEntry(idx, true);
            });
            dom.dock.appendChild(b);
        });
    }

    /* -------------------------------------------------------------- Scroll */
    function paintScroll() {
        S.raf = 0;
        if (!S.pathLen) return;
        var max = Math.max(1, S.worldH - global.innerHeight);
        var progress = clamp((global.pageYOffset || D.documentElement.scrollTop || 0) / max, 0, 1);
        dom.travel.style.transform = 'translate3d(0,' + (-progress * max).toFixed(2) + 'px,0)';
        var offset = S.pathLen * (1 - progress);
        dom.path.style.strokeDasharray = S.pathLen;
        dom.path.style.strokeDashoffset = offset;
        dom.pathGlow.style.strokeDasharray = S.pathLen;
        dom.pathGlow.style.strokeDashoffset = offset;
        dom.hint.classList.toggle('is-off', progress > .04);

        var active = -1;
        for (var i = 0; i < S.points.length; i++) {
            if (S.points[i].t <= progress + .002) active = i;
        }
        if (active !== S.active) {
            S.active = active;
            Array.prototype.forEach.call(dom.stars.children, function (node, idx) {
                node.classList.toggle('is-active', idx === active);
                node.classList.toggle('is-visited', idx < active);
            });
            Array.prototype.forEach.call(dom.dock.children, function (node, idx) {
                node.classList.toggle('is-active', idx === active);
            });
            if (active >= 0 && !S.holeOpen) openEntry(active, false);
        }

        var holeOn = progress >= .985 && S.entries.length > 0;
        if (holeOn !== S.holeOpen) {
            if (holeOn) showHole(); else closeHole();
        }
    }

    function onScroll() {
        if (S.raf) return;
        S.raf = global.requestAnimationFrame(paintScroll);
    }

    /* --------------------------------------------------------------- Panel */
    function plainText(entry) {
        var parts = [];
        if (entry.summary) parts.push(entry.summary);
        if (entry.body) parts.push(entry.body);
        if (!parts.length) parts.push(entry.subtitle || 'Chưa có nội dung cho ngôi sao này.');
        return parts.join('\n\n');
    }

    function openEntry(idx, force) {
        var entry = S.entries[idx];
        if (!entry) return;
        S.active = idx;
        dom.panel.hidden = false;
        dom.panelKicker.textContent = (idx + 1 < 10 ? '0' + (idx + 1) : String(idx + 1)) +
            ' / ' + (entry.category ? entry.category.toUpperCase() : 'STAR');
        dom.panelTitle.textContent = entry.title;
        dom.panelSub.textContent = entry.subtitle;
        dom.panelSub.hidden = !entry.subtitle;
        dom.panel.style.setProperty('--bkc-accent', entry.accent || 'var(--bkc-pink)');

        dom.tags.textContent = '';
        dom.tags.hidden = !entry.tags.length;
        entry.tags.forEach(function (t) { dom.tags.appendChild(el('li', null, t)); });

        paintDockActive(idx);
        typeText(entry, force);
        mediaToken(entry);
        if (force) {
            try { dom.panel.focus({ preventScroll: true }); } catch (e) { }
        }
    }

    function paintDockActive(idx) {
        Array.prototype.forEach.call(dom.dock.children, function (node, i) {
            node.classList.toggle('is-active', i === idx);
        });
        Array.prototype.forEach.call(dom.stars.children, function (node, i) {
            node.classList.toggle('is-active', i === idx);
        });
    }

    function typeText(entry, force) {
        cancelTyping();
        dom.type.textContent = '';
        var caret = el('span', 'bkc-caret');
        var text = plainText(entry);

        if (S.typed[entry.id] || reduced()) {
            dom.type.textContent = text;
            S.typed[entry.id] = true;
            revealMedia(entry, 0);
            return;
        }

        dom.type.appendChild(caret);
        var i = 0;
        var perFrame = Math.max(1, Math.min(6, Math.ceil(text.length / 150)));
        function step() {
            if (!dom.type.isConnected) return;
            i = Math.min(text.length, i + perFrame);
            dom.type.textContent = text.slice(0, i);
            dom.type.appendChild(caret);
            if (i >= text.length) {
                S.typed[entry.id] = true;
                caret.classList.add('is-off');
                S.typing = null;
                return;
            }
            S.typing = global.requestAnimationFrame(step);
        }
        S.typing = global.requestAnimationFrame(step);
        revealMedia(entry, 220);
    }

    function cancelTyping() {
        if (S.typing) global.cancelAnimationFrame(S.typing);
        S.typing = null;
    }

    function finishTyping() {
        var entry = S.entries[S.active];
        if (!entry) return;
        cancelTyping();
        dom.type.textContent = plainText(entry);
        S.typed[entry.id] = true;
        revealMedia(entry, 0);
    }

    /* Media: khung theo đúng tỉ lệ gốc, tải lười, một con trỏ ảo kéo ảnh vào. */
    function mediaToken(entry) {
        var token = ++S.mediaToken;
        dom.media.textContent = '';
        dom.media.hidden = !entry.media.length;
        entry.media.forEach(function (m, i) {
            var fig = el('figure', 'bkc-fig is-incoming');
            if (m.kind === 'video') {
                var v = D.createElement('video');
                v.src = m.url;
                v.controls = true;
                v.playsInline = true;
                v.preload = 'metadata';
                v.muted = true;
                if (m.width && m.height) v.style.aspectRatio = m.width + ' / ' + m.height;
                if (m.alt) v.setAttribute('aria-label', m.alt);
                fig.appendChild(v);
            } else {
                var img = D.createElement('img');
                img.src = m.url;
                img.alt = m.alt || entry.title;
                img.loading = 'lazy';
                img.decoding = 'async';
                if (m.width && m.height) {
                    img.width = m.width;
                    img.height = m.height;
                    img.style.aspectRatio = m.width + ' / ' + m.height;
                }
                fig.appendChild(img);
            }
            if (m.caption) fig.appendChild(el('figcaption', null, m.caption));
            fig.setAttribute('data-token', String(token));
            fig.setAttribute('data-index', String(i));
            dom.media.appendChild(fig);
        });
        if (reduced()) {
            Array.prototype.forEach.call(dom.media.children, function (f) { f.classList.remove('is-incoming'); });
        }
    }

    function revealMedia(entry, delay) {
        var token = S.mediaToken;
        var figs = Array.prototype.slice.call(dom.media.children);
        if (!figs.length || reduced()) return;
        var start = function () {
            figs.forEach(function (fig, i) {
                if (Number(fig.getAttribute('data-token')) !== token) return;
                global.setTimeout(function () {
                    if (Number(fig.getAttribute('data-token')) !== token) return;
                    dragCursor(fig);
                    fig.classList.remove('is-incoming');
                }, i * 140);
            });
        };
        if (delay) global.setTimeout(start, delay); else start();
    }

    function dragCursor(fig) {
        if (reduced() || !dom.vcursor.animate) {
            dom.vcursor.classList.remove('is-on');
            return;
        }
        var r = fig.getBoundingClientRect();
        if (!r.width) return;
        var x0 = global.innerWidth * .62;
        var y0 = Math.max(90, r.top - 40);
        var x1 = r.left + Math.min(r.width * .5, 120);
        var y1 = r.top + Math.min(r.height * .4, 90);
        dom.vcursor.classList.add('is-on');
        var anim = dom.vcursor.animate([
            { transform: 'translate3d(' + x0 + 'px,' + y0 + 'px,0) scale(.85)' },
            { transform: 'translate3d(' + x1 + 'px,' + y1 + 'px,0) scale(1)' },
            { transform: 'translate3d(' + x1 + 'px,' + y1 + 'px,0) scale(.9)', offset: .8 },
            { transform: 'translate3d(' + x1 + 'px,' + (y1 + 18) + 'px,0) scale(1)', offset: 1 }
        ], { duration: 620, easing: 'cubic-bezier(.23,1,.32,1)' });
        anim.onfinish = function () { dom.vcursor.classList.remove('is-on'); };
    }

    /* ----------------------------------------------------------- Black hole */
    function buildOrbit() {
        dom.orbit.textContent = '';
        var n = S.entries.length;
        var rings = n > 9 ? [.44, .55] : [.47];
        S.entries.forEach(function (entry, i) {
            var ring = rings[i % rings.length];
            var angle = (-Math.PI / 2) + (i / n) * Math.PI * 2 + (i % rings.length ? .12 : 0);
            var b = el('button', 'bkc-point');
            b.type = 'button';
            b.style.left = (50 + Math.cos(angle) * ring * 100).toFixed(2) + '%';
            b.style.top = (50 + Math.sin(angle) * ring * 100).toFixed(2) + '%';
            b.setAttribute('aria-label', 'Mở: ' + entry.title);
            b.appendChild(el('span', 'bkc-point-label', entry.title));
            b.addEventListener('click', function (e) {
                e.stopPropagation();
                openEntry(i, true);
            });
            dom.orbit.appendChild(b);
        });
    }

    function showHole() {
        if (!S.holeOpen) {
            S.holeOpen = true;
            if (!S.holeReady) { S.holeReady = true; buildOrbit(); }
            dom.hole.hidden = false;
            dom.panel.hidden = true;
            D.body.classList.add('bkc-hole-open');
            global.requestAnimationFrame(function () { dom.hole.classList.add('is-on'); });
            dom.chain.setAttribute('aria-hidden', 'true');
        }
    }

    function closeHole() {
        if (!S.holeOpen) return;
        S.holeOpen = false;
        dom.hole.classList.remove('is-on');
        dom.chain.removeAttribute('aria-hidden');
        D.body.classList.remove('bkc-hole-open');
        global.setTimeout(function () {
            if (!S.holeOpen) dom.hole.hidden = true;
        }, 820);
    }

    function collapse() {
        if (S.collapsing) return;
        S.collapsing = true;
        dom.panel.hidden = true;
        if (reduced()) {
            global.scrollTo(0, 0);
            S.collapsing = false;
            return;
        }
        dom.rig.classList.add('is-collapsing');
        global.setTimeout(function () {
            global.scrollTo(0, 0);
            dom.rig.classList.remove('is-collapsing');
            dom.rig.style.transform = '';
            S.collapsing = false;
        }, 1250);
    }

    function dragRig() {
        var dragging = false, sx = 0, sy = 0, ox = 0, oy = 0, pid = null;
        dom.rig.addEventListener('pointerdown', function (e) {
            if (e.target.closest('button')) return;
            dragging = true;
            pid = e.pointerId;
            sx = e.clientX; sy = e.clientY;
            var t = /translate3d\((-?[\d.]+)px,\s*(-?[\d.]+)px/.exec(dom.rig.style.transform);
            ox = t ? Number(t[1]) : 0;
            oy = t ? Number(t[2]) : 0;
            dom.rig.classList.add('is-dragging');
            try { dom.rig.setPointerCapture(pid); } catch (err) { }
            e.preventDefault();
        });
        dom.rig.addEventListener('pointermove', function (e) {
            if (!dragging || e.pointerId !== pid) return;
            var maxX = Math.min(global.innerWidth * .26, 240);
            var maxY = Math.min(global.innerHeight * .2, 170);
            var dx = clamp(ox + e.clientX - sx, -maxX, maxX);
            var dy = clamp(oy + e.clientY - sy, -maxY, maxY);
            dom.rig.style.transform = 'translate3d(' + dx + 'px,' + dy + 'px,0)';
        });
        function end(e) {
            if (!dragging || (e && e.pointerId !== pid)) return;
            dragging = false;
            dom.rig.classList.remove('is-dragging');
            try { dom.rig.releasePointerCapture(pid); } catch (err) { }
        }
        dom.rig.addEventListener('pointerup', end);
        dom.rig.addEventListener('pointercancel', end);
    }

    /* -------------------------------------------------------------- Khung */
    function bind() {
        dom.loading = $('bkcLoading');
        dom.state = $('bkcState');
        dom.stateTitle = $('bkcStateTitle');
        dom.stateBody = $('bkcStateBody');
        dom.chain = $('bkcChain');
        dom.scroll = $('bkcScroll');
        dom.stage = $('bkcStage');
        dom.travel = $('bkcTravel');
        dom.svg = $('bkcSvg');
        dom.path = $('bkcPath');
        dom.pathGlow = $('bkcPathGlow');
        dom.pathBase = $('bkcPathBase');
        dom.stars = $('bkcStars');
        dom.dust = $('bkcDust');
        dom.dock = $('bkcDock');
        dom.hint = $('bkcHint');
        dom.panel = $('bkcPanel');
        dom.panelKicker = $('bkcPanelKicker');
        dom.panelTitle = $('bkcPanelTitle');
        dom.panelSub = $('bkcPanelSub');
        dom.type = $('bkcType');
        dom.tags = $('bkcTags');
        dom.media = $('bkcMedia');
        dom.prev = $('bkcPrev');
        dom.next = $('bkcNext');
        dom.skip = $('bkcSkip');
        dom.close = $('bkcPanelClose');
        dom.hole = $('bkcHole');
        dom.rig = $('bkcHoleRig');
        dom.orbit = $('bkcOrbit');
        dom.core = $('bkcHoleCore');
        dom.replay = $('bkcHoleReplay');
        dom.vcursor = $('bkcVCursor');

        dom.close.addEventListener('click', function () { dom.panel.hidden = true; });
        dom.skip.addEventListener('click', finishTyping);
        dom.prev.addEventListener('click', function () { step(-1); });
        dom.next.addEventListener('click', function () { step(1); });
        dom.core.addEventListener('click', collapse);
        dom.replay.addEventListener('click', function () {
            closeHole();
            global.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' });
        });
        dom.stage.addEventListener('click', function (e) {
            if (e.target === dom.stage) dom.panel.hidden = true;
        });
        D.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && !dom.panel.hidden) dom.panel.hidden = true;
        });
        global.addEventListener('scroll', onScroll, { passive: true });
        global.addEventListener('resize', function () {
            global.clearTimeout(S.resizeTimer);
            S.resizeTimer = global.setTimeout(function () {
                var progress = S.worldH > global.innerHeight ? (global.pageYOffset / (S.worldH - global.innerHeight)) : 0;
                layout();
                var max = Math.max(1, S.worldH - global.innerHeight);
                global.scrollTo({ top: clamp(progress, 0, 1) * max, behavior: 'auto' });
            }, 160);
        });
        dragRig();
    }

    function step(dir) {
        if (!S.entries.length) return;
        var idx = clamp(S.active + dir, 0, S.entries.length - 1);
        var max = Math.max(1, S.worldH - global.innerHeight);
        closeHole();
        dom.panel.hidden = false;
        global.scrollTo({ top: S.points[idx].t * max, behavior: reduced() ? 'auto' : 'smooth' });
        openEntry(idx, true);
    }

    function fail(title, body) {
        dom.loading.classList.add('is-done');
        dom.state.hidden = false;
        dom.stateTitle.textContent = title;
        dom.stateBody.textContent = body;
    }

    function start() {
        bind();
        loadEntries().then(function (entries) {
            S.entries = entries;
            dom.loading.classList.add('is-done');
            if (!entries.length) {
                fail('Chưa có ngôi sao nào',
                    'Người sáng lập chưa công bố thông tin nào trên Cosmic Chain. Hãy quay lại sau.');
                return;
            }
            dom.chain.hidden = false;
            layout();
            paintScroll();
            global.setTimeout(function () {
                if (!S.holeOpen && S.active >= 0) openEntry(S.active, false);
            }, 420);
        }).catch(function (err) {
            fail('Không mở được Cosmic Chain',
                (err && err.message ? err.message : 'Lỗi không xác định.') + ' Hãy tải lại trang.');
        });
    }

    if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start, { once: true });
    else start();
})(typeof window !== 'undefined' ? window : this);
