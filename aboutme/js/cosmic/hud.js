/* =========================================================================
   aboutme/js/cosmic/hud.js — lớp chữ và điều khiển bằng HTML.
   Chỉ dựng DOM bằng textContent. Mọi nội dung dài (mô tả, thân bài) đều
   nằm ở đây để đọc được, còn cảnh 3D phía sau chỉ lo phần hình.
   ========================================================================= */

import { reducedMotion, el } from './utils.js';

function pad2(n) { return (n < 10 ? '0' : '') + n; }

export function createHud(handlers) {
    var D = document;
    var $ = function (id) { return D.getElementById(id); };

    var dom = {
        loading: $('bkcLoading'),
        state: $('bkcState'),
        stateTitle: $('bkcStateTitle'),
        stateBody: $('bkcStateBody'),
        spacer: $('bkcSpacer'),
        hint: $('bkcHint'),
        dock: $('bkcDock'),
        panel: $('bkcPanel'),
        panelClose: $('bkcPanelClose'),
        panelIndex: $('bkcPanelIndex'),
        panelTotal: $('bkcPanelTotal'),
        panelCat: $('bkcPanelCat'),
        panelTitle: $('bkcPanelTitle'),
        panelSub: $('bkcPanelSub'),
        typeBox: $('bkcType'),
        typeText: $('bkcTypeText'),
        tags: $('bkcTags'),
        media: $('bkcMedia'),
        prev: $('bkcPrev'),
        next: $('bkcNext'),
        skip: $('bkcSkip'),
        quality: $('bkcQuality'),
        progress: $('bkcProgressBar'),
        phase: $('bkcPhaseLabel'),
        holeUI: $('bkcHoleUI'),
        holeTip: $('bkcHoleTip'),
        replay: $('bkcReplay'),
        devour: $('bkcDevour'),
        labels: $('bkcLabels'),
        fallback: $('bkcFallback'),
        fallbackList: $('bkcFallbackList'),
        status: $('bkcStatus'),
        live: $('bkcLive'),
        absorb: $('bkcAbsorb')
    };

    var H = handlers || {};
    var state = {
        total: 0,
        active: -1,
        typing: null,
        typingToken: 0,
        labels: [],
        entries: [],
        holeMode: false
    };

    var segmenter = null;
    try {
        if (typeof Intl !== 'undefined' && Intl.Segmenter) {
            segmenter = new Intl.Segmenter('vi', { granularity: 'grapheme' });
        }
    } catch (e) { /* trình duyệt cũ */ }

    function graphemes(text) {
        if (segmenter) {
            try { return Array.from(segmenter.segment(text), function (s) { return s.segment; }); }
            catch (e) { /* dùng Array.from */ }
        }
        return Array.from(text);
    }

    /* --------------------------------------------------------------- Typing */
    function cancelTyping() {
        state.typingToken++;
        if (state.typing) {
            cancelAnimationFrame(state.typing);
            state.typing = null;
        }
    }

    function finishTyping() {
        if (!state.typing && !state.pendingText) return;
        cancelTyping();
        if (state.pendingText != null) dom.typeText.textContent = state.pendingText;
        dom.typeBox.classList.add('is-done');
        state.pendingText = '';
    }

    function typeText(full) {
        cancelTyping();
        state.pendingText = full || '';
        dom.typeText.textContent = '';
        dom.typeBox.classList.remove('is-done');
        if (!full) {
            dom.typeBox.classList.add('is-done');
            return;
        }
        if (reducedMotion()) {
            dom.typeText.textContent = full;
            dom.typeBox.classList.add('is-done');
            return;
        }
        var token = ++state.typingToken;
        var parts = graphemes(full);
        var i = 0;
        var last = 0;
        function frame(now) {
            if (token !== state.typingToken) return;
            if (!last) last = now;
            var dt = Math.min(72, now - last);
            last = now;
            i = Math.min(parts.length, i + Math.max(1, Math.round(dt / 9)));
            dom.typeText.textContent = parts.slice(0, i).join('');
            if (i < parts.length) {
                state.typing = requestAnimationFrame(frame);
            } else {
                state.typing = null;
                state.pendingText = '';
                dom.typeBox.classList.add('is-done');
            }
        }
        state.typing = requestAnimationFrame(frame);
    }

    /* ----------------------------------------------------------------- Media */
    function paintMedia(entry) {
        dom.media.textContent = '';
        var list = Array.isArray(entry.media) ? entry.media : [];
        dom.media.hidden = !list.length;
        if (!list.length) return;
        list.forEach(function (m) {
            var a = el('a', 'bkc-media-item');
            a.href = m.url;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            var node;
            if (m.kind === 'video') {
                node = el('video');
                node.muted = true;
                node.loop = true;
                node.playsInline = true;
                node.preload = 'metadata';
                node.src = m.url;
            } else {
                node = el('img');
                node.src = m.url;
                node.alt = m.alt || entry.title || '';
                node.loading = 'lazy';
                node.decoding = 'async';
            }
            a.appendChild(node);
            a.appendChild(el('span', null, m.caption || m.alt || (m.kind === 'video' ? 'Video' : 'Ảnh')));
            dom.media.appendChild(a);
        });
    }

    /* ----------------------------------------------------------------- Panel */
    function showPanel(entry, index, total, closable) {
        state.active = index;
        dom.panel.hidden = false;
        dom.panelClose.hidden = !closable;
        dom.panelIndex.textContent = pad2(index + 1);
        dom.panelTotal.textContent = pad2(total);
        dom.panelCat.textContent = entry.category || 'Star';
        dom.panelTitle.textContent = entry.title || 'Không tên';
        dom.panelSub.textContent = entry.subtitle || '';
        dom.panelSub.hidden = !entry.subtitle;

        dom.tags.textContent = '';
        var tags = Array.isArray(entry.tags) ? entry.tags : [];
        dom.tags.hidden = !tags.length;
        tags.forEach(function (t) { dom.tags.appendChild(el('li', null, t)); });

        var full = [entry.summary, entry.body].filter(Boolean).join('\n\n');
        typeText(full);
        paintMedia(entry);

        dom.prev.disabled = index <= 0;
        dom.next.disabled = index >= total - 1;

        dom.panel.classList.remove('is-in');
        void dom.panel.offsetWidth;
        dom.panel.classList.add('is-in');

        dom.status.textContent = 'Ngôi sao ' + (index + 1) + ' trên ' + total + ': ' + entry.title + '.';
    }

    function hidePanel() {
        finishTyping();
        cancelTyping();
        dom.panel.hidden = true;
        dom.panel.classList.remove('is-in');
        state.active = -1;
    }

    function paintDockActive(index, holeMode) {
        Array.prototype.forEach.call(dom.dock.children, function (btn, i) {
            var on = i === index;
            btn.classList.toggle('is-active', on);
            if (on) btn.setAttribute('aria-current', 'true');
            else btn.removeAttribute('aria-current');
            if (holeMode && on) btn.classList.add('is-end');
            else btn.classList.remove('is-end');
        });
    }

    function buildDock(entries) {
        dom.dock.textContent = '';
        entries.forEach(function (entry, i) {
            var b = el('button', 'bkc-dock-btn');
            b.type = 'button';
            b.setAttribute('aria-label', 'Ngôi sao ' + (i + 1) + ': ' + entry.title);
            b.appendChild(el('span', 'bkc-dock-dot'));
            b.appendChild(el('span', 'bkc-dock-index', pad2(i + 1)));
            b.appendChild(el('span', 'bkc-dock-label', entry.title));
            b.addEventListener('click', function () {
                if (H.onSelect) H.onSelect(i, 'dock');
            });
            dom.dock.appendChild(b);
        });
        var end = el('button', 'bkc-dock-btn');
        end.type = 'button';
        end.setAttribute('aria-label', 'Đi tới cuối chuỗi — hố đen');
        end.appendChild(el('span', 'bkc-dock-dot'));
        end.appendChild(el('span', 'bkc-dock-index', 'END'));
        end.addEventListener('click', function () { if (H.onEnd) H.onEnd(); });
        dom.dock.appendChild(end);
        dom.dock.hidden = false;
    }

    function buildLabels(entries) {
        dom.labels.textContent = '';
        state.labels = entries.map(function (entry, i) {
            var n = el('span', 'bkc-label');
            n.appendChild(el('i'));
            n.appendChild(el('span', null, entry.title.length > 26 ? entry.title.slice(0, 24) + '…' : entry.title));
            n.dataset.index = String(i);
            dom.labels.appendChild(n);
            return n;
        });
    }

    function setLabelPositions(list) {
        if (!state.labels.length) return;
        for (var i = 0; i < state.labels.length; i++) {
            var node = state.labels[i];
            var p = list[i];
            if (!p || !p.visible) {
                node.classList.remove('is-on');
                continue;
            }
            node.classList.add('is-on');
            node.classList.toggle('is-active', !!p.active);
            node.style.transform = 'translate3d(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px,0) translate(-50%,-50%)';
            node.style.opacity = String(Math.max(0, Math.min(1, p.alpha)));
        }
        dom.labels.hidden = false;
    }

    function setLabelsVisible(on) {
        dom.labels.hidden = !on;
        if (!on) state.labels.forEach(function (n) { n.classList.remove('is-on'); });
    }

    /* ------------------------------------------------------------------ Misc */
    function setProgress(p) {
        dom.progress.style.width = Math.max(0, Math.min(100, p * 100)).toFixed(2) + '%';
    }

    function setPhase(text) {
        dom.phase.textContent = text;
    }

    function setHint(on) {
        dom.hint.hidden = !on;
        dom.hint.classList.toggle('is-out', !on);
    }

    function setDockVisible(on) {
        dom.dock.hidden = !on;
    }

    function setHoleMode(on) {
        state.holeMode = !!on;
        dom.holeUI.hidden = !on;
        if (!on) {
            dom.holeTip.textContent = '';
            dom.holeTip.classList.remove('is-hot');
        }
    }

    function tip(text, hot) {
        dom.holeTip.textContent = text || '';
        dom.holeTip.classList.toggle('is-hot', !!hot);
    }

    function setQualityLabel(label) {
        dom.quality.textContent = label;
        dom.quality.setAttribute('aria-label', 'Chất lượng hình ảnh: ' + label);
    }

    function hideLoading() {
        if (!dom.loading) return;
        dom.loading.classList.add('is-out');
        setTimeout(function () {
            if (dom.loading) dom.loading.hidden = true;
        }, 520);
    }

    function showState(title, body) {
        dom.stateTitle.textContent = title;
        dom.stateBody.textContent = body;
        dom.state.hidden = false;
        dom.dock.hidden = true;
        dom.panel.hidden = true;
        setHint(false);
        hideLoading();
    }

    function showFallback(entries) {
        dom.fallback.hidden = false;
        dom.fallbackList.textContent = '';
        entries.forEach(function (entry) {
            var card = el('article', 'bkc-fallback-card');
            card.appendChild(el('p', 'bkc-panel-cat', entry.category || 'Star'));
            card.appendChild(el('h2', null, entry.title));
            var text = [entry.summary, entry.body].filter(Boolean).join('\n\n');
            if (text) card.appendChild(el('p', null, text));
            if (entry.tags && entry.tags.length) {
                var ul = el('ul', 'bkc-tags');
                entry.tags.forEach(function (t) { ul.appendChild(el('li', null, t)); });
                card.appendChild(ul);
            }
            if (entry.media && entry.media.length) {
                var strip = el('div', 'bkc-media');
                entry.media.forEach(function (m) {
                    var a = el('a', 'bkc-media-item');
                    a.href = m.url;
                    a.target = '_blank';
                    a.rel = 'noopener noreferrer';
                    if (m.kind === 'video') {
                        var v = el('video');
                        v.src = m.url; v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'metadata';
                        a.appendChild(v);
                    } else {
                        var img = el('img');
                        img.src = m.url; img.alt = m.alt || ''; img.loading = 'lazy';
                        a.appendChild(img);
                    }
                    a.appendChild(el('span', null, m.caption || m.alt || 'Mở tệp'));
                    strip.appendChild(a);
                });
                card.appendChild(strip);
            }
            dom.fallbackList.appendChild(card);
        });
        hideLoading();
        dom.loading.hidden = true;
        dom.loading.classList.add('is-out');
    }

    function announce(text) { dom.live.textContent = text; }

    function bind() {
        dom.quality.addEventListener('click', function () { if (H.onQuality) H.onQuality(); });
        dom.skip.addEventListener('click', finishTyping);
        dom.prev.addEventListener('click', function () { if (H.onPrev) H.onPrev(); });
        dom.next.addEventListener('click', function () { if (H.onNext) H.onNext(); });
        dom.panelClose.addEventListener('click', function () { if (H.onClose) H.onClose(); });
        dom.replay.addEventListener('click', function () { if (H.onReplay) H.onReplay(); });
        dom.devour.addEventListener('click', function () { if (H.onDevour) H.onDevour(); });
    }

    bind();

    return {
        dom: dom,
        buildDock: buildDock,
        buildLabels: buildLabels,
        setLabelPositions: setLabelPositions,
        setLabelsVisible: setLabelsVisible,
        showPanel: showPanel,
        hidePanel: hidePanel,
        paintDockActive: paintDockActive,
        setProgress: setProgress,
        setPhase: setPhase,
        setHint: setHint,
        setDockVisible: setDockVisible,
        setHoleMode: setHoleMode,
        tip: tip,
        setQualityLabel: setQualityLabel,
        hideLoading: hideLoading,
        showState: showState,
        showFallback: showFallback,
        finishTyping: finishTyping,
        announce: announce,
        entries: function (list) { state.entries = list; state.total = list.length; },
        isHoleMode: function () { return state.holeMode; }
    };
}
