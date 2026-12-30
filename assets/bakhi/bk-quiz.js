/* bk-quiz.js — bộ máy làm bài dùng chung cho trang đề từng câu.

   Quy ước quan trọng (yêu cầu người dùng, mục III.1):
   - Chọn đáp án, xem gợi ý, xem đáp án, nhập câu trả lời: KHÔNG cuộn màn hình.
   - Chỉ cuộn khi thật sự chuyển sang câu khác (Câu trước / Câu sau / chip / tab phần).
   Vì vậy `render()` không bao giờ gọi scroll; chỉ `goTo()` mới cuộn.

   Dùng: BKQuiz.mount({ data, storageKey }) với
   data = { title, minutes, score, parts:[{key,full}], questions:[...] }.
   Mỗi câu: { part, type:'mcq'|'tf'|'short'|'essay', points, prompt, figure?, ... }
*/
(function () {
  'use strict';
  if (window.BKQuiz) return;

  function el(tag, cls, html) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (html != null) node.innerHTML = html;
    return node;
  }

  function norm(value) {
    return String(value == null ? '' : value)
      .toLowerCase()
      .replace(/[–—−]/g, '-')
      .replace(/\s+/g, '')
      .replace(/,/g, '.')
      .replace(/[.;]+$/, '');
  }

  function fmtPoint(n) {
    var s = (Math.round(n * 100) / 100).toString();
    return s.replace('.', ',');
  }

  function mount(cfg) {
    var data = cfg.data || {};
    var QUESTIONS = data.questions || [];
    var PARTS = data.parts || [{ key: 'I', full: 'Phần I' }];
    var key = cfg.storageKey || ('bkquiz:' + (data.title || 'de'));
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var stage = document.getElementById('stage');
    var partsEl = document.getElementById('parts');
    var chips = document.getElementById('chips');
    var barFill = document.getElementById('barFill');
    var bar = document.getElementById('bar');
    var qIndex = document.getElementById('qIndex');
    var answeredCount = document.getElementById('answeredCount');
    var navCount = document.getElementById('navCount');
    var prevBtn = document.getElementById('prevBtn');
    var nextBtn = document.getElementById('nextBtn');
    if (!stage) return;

    /* Bố cục chung (2026-12-27): cặp Câu trước / Câu sau chỉ hiện SAU khi trả
       lời, nằm dưới lời giải. Thanh câu hỏi ở trên (tab phần + chip) dùng để
       chuyển câu khi chưa trả lời. Vì vậy thanh nút cố định dưới màn hình ẩn đi;
       hai nút gốc vẫn nằm trong tài liệu để phím ← → và trạng thái disabled
       của syncChrome() tiếp tục chạy như cũ. */
    var bottomNav = document.querySelector('.qz-nav');
    if (bottomNav) bottomNav.hidden = true;

    /* ---------- trạng thái ---------- */
    var state = { pick: {}, tf: {}, text: {}, short: {}, guide: {}, answer: {}, order: null, opts: null };
    try {
      var saved = JSON.parse(localStorage.getItem(key) || 'null');
      if (saved && typeof saved === 'object') {
        state.pick = saved.pick || {};
        state.tf = saved.tf || {};
        state.text = saved.text || {};
        state.short = saved.short || {};
        state.guide = saved.guide || {};
        state.answer = saved.answer || {};
        state.order = saved.order || null;
        state.opts = saved.opts || null;
      }
    } catch (e) { /* dữ liệu hỏng thì bắt đầu mới */ }

    function save() {
      try { localStorage.setItem(key, JSON.stringify(state)); } catch (e) { /* chế độ riêng tư */ }
    }

    var byPart = PARTS.map(function () { return []; });
    QUESTIONS.forEach(function (q, i) { (byPart[q.part] || byPart[0]).push(i); });

    /* Xáo trộn: mọi hoán vị là mảng perm[viTriMoi] = viTriCu. Giữ thứ tự đã lưu
       trong localStorage để tải lại trang không nhảy câu; dữ liệu gốc không bị
       sửa vì mỗi lần tải trang nhận bản sao câu hỏi mới. */
    function sameSet(a, b) {
      if (!Array.isArray(a) || a.length !== b.length) return false;
      var x = a.slice().sort().join(',');
      var y = b.slice().sort().join(',');
      return x === y;
    }

    function identity(n) {
      var r = [];
      for (var k = 0; k < n; k++) r.push(k);
      return r;
    }

    function validPerm(perm, n) {
      if (!Array.isArray(perm) || perm.length !== n) return false;
      var seen = {};
      for (var k = 0; k < n; k++) {
        var v = perm[k];
        if (typeof v !== 'number' || v < 0 || v >= n || seen[v]) return false;
        seen[v] = 1;
      }
      return true;
    }

    function applyPerm(list, perm) {
      return perm.map(function (k) { return list[k]; });
    }

    var orders = state.opts || {};

    if (data.shuffle && window.BKShuffle) {
      var orderOk = Array.isArray(state.order) && state.order.length === PARTS.length;
      for (var ok = 0; orderOk && ok < PARTS.length; ok++) {
        if (!sameSet(state.order[ok], byPart[ok])) orderOk = false;
      }
      if (orderOk) {
        byPart = state.order;
      } else {
        state.order = byPart.map(function (list) { return window.BKShuffle.shuffleArray(list); });
        byPart = state.order;
        save();
      }

      var fresh = false;
      QUESTIONS.forEach(function (q, i) {
        if (!Array.isArray(q.options) || q.options.length < 2) return;
        var n = q.options.length;
        var perm = orders[i];
        if (!validPerm(perm, n)) {
          perm = window.BKShuffle.shuffleArray(identity(n));
          orders[i] = perm;
          fresh = true;
        }
        q.options = applyPerm(q.options, perm);
        if (typeof q.answer === 'number') q.answer = perm.indexOf(q.answer);
      });
      state.opts = orders;
      if (fresh) save();
    }

    var part = 0;
    var pos = 0;
    var TOTAL = QUESTIONS.length;
    var TOTAL_POINT = QUESTIONS.reduce(function (sum, q) { return sum + (q.points || 0); }, 0);

    function cur() { return byPart[part][pos]; }

    /* Nút Xáo trộn ở header (dùng chung cho mọi trang đề): xáo lại thứ tự câu
       và thứ tự phương án, giữ nguyên câu trả lời đã làm. Thứ tự mới lưu vào
       localStorage nên tải lại trang không nhảy câu. */
    function reshuffle() {
      if (!window.BKShuffle) return;
      var keep = cur();
      byPart = byPart.map(function (list) { return window.BKShuffle.shuffleArray(list); });
      state.order = byPart;

      QUESTIONS.forEach(function (q, i) {
        if (!Array.isArray(q.options) || q.options.length < 2) return;
        var n = q.options.length;
        var roll = window.BKShuffle.shuffleArray(identity(n));
        var prev = validPerm(orders[i], n) ? orders[i] : identity(n);
        q.options = applyPerm(q.options, roll);
        if (typeof q.answer === 'number') q.answer = roll.indexOf(q.answer);
        if (typeof state.pick[i] === 'number') state.pick[i] = roll.indexOf(state.pick[i]);
        orders[i] = roll.map(function (k) { return prev[k]; });
      });
      state.opts = orders;

      for (var p = 0; p < byPart.length; p++) {
        var at = byPart[p].indexOf(keep);
        if (at >= 0) { part = p; pos = at; break; }
      }
      save();
      buildParts();
      render();
      syncChrome();
    }

    function buildShuffleControl() {
      var top = document.querySelector('.qz-top');
      if (!top) return;
      var box = el('div', 'qz-actions');
      var crumb = top.querySelector('.qz-crumb');
      if (crumb) box.appendChild(crumb);          // chuyển lên cùng hàng với nút
      var live = el('span', 'qz-sr');
      live.setAttribute('role', 'status');
      live.setAttribute('aria-live', 'polite');
      var btn = el('button', 'qz-shuffle', 'Xáo trộn');
      btn.type = 'button';
      btn.title = 'Xáo trộn lại thứ tự câu hỏi và phương án; câu trả lời đã làm được giữ nguyên';
      btn.addEventListener('click', function () {
        reshuffle();
        live.textContent = 'Đã xáo trộn câu hỏi và phương án.';
      });
      box.appendChild(btn);
      box.appendChild(live);
      top.appendChild(box);
      mountShuffleFab(live);
    }

    /* Nút Xáo trộn nổi ở góc phải dưới (dưới nút Báo cáo), kéo thả bằng chuột
       và cảm ứng. Vị trí nhớ trong localStorage; phím Home trả về mặc định. */
    function mountShuffleFab(live) {
      if (document.getElementById('bkShuffleFab')) return;
      var KEY = 'bakhiShuffleFabPos.v1';
      var fab = el('button', 'qz-shuffle qz-shuffle-fab', '<span class="qz-shuffle-ic" aria-hidden="true">\u21c4</span><span>Xáo trộn</span>');
      fab.id = 'bkShuffleFab';
      fab.type = 'button';
      fab.title = 'Xáo trộn câu hỏi và phương án — kéo để đổi vị trí, phím Home trả về mặc định';
      fab.setAttribute('aria-label', 'Xáo trộn câu hỏi và phương án');
      document.body.appendChild(fab);

      var drag = null;
      var draggedAt = 0;

      function readPos() {
        try {
          var raw = JSON.parse(localStorage.getItem(KEY) || 'null');
          if (raw && Number.isFinite(raw.x) && Number.isFinite(raw.y)) return raw;
        } catch (e) { }
        return null;
      }
      function writePos(p) {
        try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) { }
      }
      function place(x, y) {
        var w = fab.offsetWidth || 110;
        var h = fab.offsetHeight || 40;
        var maxX = Math.max(8, (window.innerWidth || 1024) - w - 8);
        var maxY = Math.max(8, (window.innerHeight || 768) - h - 8);
        x = Math.max(8, Math.min(Math.round(x), maxX));
        y = Math.max(8, Math.min(Math.round(y), maxY));
        fab.style.left = x + 'px';
        fab.style.top = y + 'px';
        fab.style.right = 'auto';
        fab.style.bottom = 'auto';
        return { x: x, y: y };
      }
      function resetPos() {
        try { localStorage.removeItem(KEY); } catch (e) { }
        fab.style.left = '';
        fab.style.top = '';
        fab.style.right = '';
        fab.style.bottom = '';
        fab.classList.remove('is-moved');
      }
      var saved = readPos();
      if (saved) { place(saved.x, saved.y); fab.classList.add('is-moved'); }

      function onDown(e) {
        if (e.button != null && e.button !== 0) return;
        var box = fab.getBoundingClientRect();
        drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: e.clientX - box.left, oy: e.clientY - box.top, moved: false };
        try { fab.setPointerCapture(e.pointerId); } catch (err) { }
      }
      function onMove(e) {
        if (!drag || drag.id !== e.pointerId) return;
        var dx = e.clientX - drag.sx;
        var dy = e.clientY - drag.sy;
        if (!drag.moved && (Math.abs(dx) + Math.abs(dy) < 6)) return;
        drag.moved = true;
        fab.classList.add('is-drag');
        if (e.cancelable) e.preventDefault();
        drag.last = place(e.clientX - drag.ox, e.clientY - drag.oy);
      }
      function onUp(e) {
        if (!drag || drag.id !== e.pointerId) return;
        var moved = drag.moved;
        var last = drag.last;
        drag = null;
        fab.classList.remove('is-drag');
        try { fab.releasePointerCapture(e.pointerId); } catch (err) { }
        if (!moved) return;
        draggedAt = Date.now();
        fab.classList.add('is-moved');
        var box = fab.getBoundingClientRect();
        writePos(last || place(box.left, box.top));
      }
      fab.addEventListener('pointerdown', onDown);
      fab.addEventListener('pointermove', onMove);
      fab.addEventListener('pointerup', onUp);
      fab.addEventListener('pointercancel', onUp);
      fab.addEventListener('click', function () {
        if (Date.now() - draggedAt < 350) return;
        reshuffle();
        if (live) live.textContent = 'Đã xáo trộn câu hỏi và phương án.';
        if (window.BK && window.BK.ui && window.BK.ui.toast) {
          try { window.BK.ui.toast('Đã xáo trộn câu hỏi và phương án.', 'info'); } catch (e) { }
        }
      });
      fab.addEventListener('keydown', function (e) {
        var step = e.shiftKey ? 40 : 12;
        var box = fab.getBoundingClientRect();
        var x = box.left, y = box.top, handled = true;
        if (e.key === 'ArrowLeft') x -= step;
        else if (e.key === 'ArrowRight') x += step;
        else if (e.key === 'ArrowUp') y -= step;
        else if (e.key === 'ArrowDown') y += step;
        else if (e.key === 'Home') { e.preventDefault(); resetPos(); return; }
        else handled = false;
        if (!handled) return;
        e.preventDefault();
        writePos(place(x, y));
        fab.classList.add('is-moved');
      });
      window.addEventListener('resize', function () {
        if (!fab.classList.contains('is-moved')) return;
        var box = fab.getBoundingClientRect();
        if (box.width) place(box.left, box.top);
      });
    }

    /* Nhãn phần: "Phần I" ở đề Hóa, "Language" ở đề Tiếng Anh. */
    function partLabel(k) { return PARTS[k].meta || ('Phần ' + PARTS[k].key); }

    function tfDone(q, i) {
      var rec = state.tf[i] || {};
      return q.items.every(function (_, k) { return typeof rec[k] === 'boolean'; });
    }

    function isDone(i) {
      var q = QUESTIONS[i];
      if (q.type === 'essay') return !!(state.guide[i] || state.answer[i]);
      if (q.type === 'tf') return tfDone(q, i);
      if (q.type === 'short') return !!state.short[i];
      return state.pick[i] != null;
    }

    function earned(i) {
      var q = QUESTIONS[i];
      if (q.type === 'essay' || q.verify) return 0;
      if (q.type === 'tf') {
        var rec = state.tf[i] || {};
        var each = (q.points || 0) / (q.items.length || 1);   // q.points là điểm cả câu
        return q.items.reduce(function (s, it, k) { return s + (rec[k] === it.answer ? each : 0); }, 0);
      }
      if (q.type === 'short') {
        var s = state.short[i];
        return s && s.ok ? (q.points || 0) : 0;
      }
      return state.pick[i] === q.answer ? (q.points || 0) : 0;
    }

    /* ---------- khung trang ---------- */
    function syncChrome() {
      var done = 0;
      var score = 0;
      for (var i = 0; i < TOTAL; i++) {
        if (isDone(i)) done++;
        score += earned(i);
      }
      qIndex.textContent = 'Câu ' + (pos + 1) + '/' + byPart[part].length + ' · ' + partLabel(part);
      navCount.textContent = String(pos + 1);
      answeredCount.textContent = 'Đã làm ' + done + '/' + TOTAL + ' · ' + fmtPoint(score) + '/' + fmtPoint(TOTAL_POINT) + ' điểm';
      var pct = TOTAL ? Math.round((done / TOTAL) * 100) : 0;
      barFill.style.width = pct + '%';
      bar.setAttribute('aria-valuenow', String(pct));
      prevBtn.disabled = part === 0 && pos === 0;
      nextBtn.disabled = part === PARTS.length - 1 && pos === byPart[part].length - 1;
      Array.prototype.forEach.call(partsEl.children, function (tab, k) {
        tab.classList.toggle('is-active', k === part);
        tab.setAttribute('aria-selected', k === part ? 'true' : 'false');
      });
      Array.prototype.forEach.call(chips.children, function (chip, k) {
        var gi = byPart[part][k];
        chip.classList.toggle('is-done', isDone(gi));
        chip.classList.toggle('is-current', k === pos);
        chip.setAttribute('aria-current', k === pos ? 'true' : 'false');
      });
    }

    function buildParts() {
      partsEl.innerHTML = '';
      PARTS.forEach(function (p, k) {
        var tab = el('button', 'qz-tab');
        tab.type = 'button';
        tab.setAttribute('role', 'tab');
        tab.textContent = p.full;
        tab.setAttribute('aria-label', p.full + ' · ' + byPart[k].length + ' câu');
        tab.dataset.part = String(k);
        partsEl.appendChild(tab);
      });
      if (!partsEl.dataset.bound) {
        partsEl.dataset.bound = '1';
        partsEl.addEventListener('click', function (ev) {
          var tab = ev.target.closest('.qz-tab');
          if (!tab) return;
          goTo(Number(tab.dataset.part), 0);
        });
      }
    }

    function buildChips() {
      chips.innerHTML = '';
      byPart[part].forEach(function (gi, k) {
        var chip = el('button', 'qz-chip', String(k + 1));
        chip.type = 'button';
        chip.setAttribute('aria-label', 'Câu ' + (k + 1) + ' phần ' + PARTS[part].key +
          (QUESTIONS[gi].type === 'essay' ? ' (tự luận)' : ''));
        chip.dataset.pos = String(k);
        chips.appendChild(chip);
      });
      if (!chips.dataset.bound) {
        chips.dataset.bound = '1';
        chips.addEventListener('click', function (ev) {
          var chip = ev.target.closest('.qz-chip');
          if (!chip) return;
          goTo(part, Number(chip.dataset.pos));
        });
      }
    }

    /* Hàng Câu trước / Câu sau đặt dưới lời giải, chỉ có khi câu đã trả lời. */
    function navRow() {
      var box = el('div', 'qz-solnav');
      box.setAttribute('role', 'group');
      box.setAttribute('aria-label', 'Điều hướng câu hỏi');
      var prev = el('button', 'qz-btn qz-navbtn', '<span aria-hidden="true">←</span> Câu trước');
      prev.type = 'button';
      prev.disabled = part === 0 && pos === 0;
      prev.addEventListener('click', goPrev);
      var next = el('button', 'qz-btn qz-btn--primary qz-navbtn', 'Câu sau <span aria-hidden="true">→</span>');
      next.type = 'button';
      next.disabled = part === PARTS.length - 1 && pos === byPart[part].length - 1;
      next.addEventListener('click', goNext);
      box.appendChild(prev);
      box.appendChild(next);
      return box;
    }

    /* ---------- khối lời giải ---------- */
    function solution(kind, badge, answerLine, body, steps) {
      var box = el('div', 'qz-sol is-' + kind);
      var head = el('div', 'qz-solhead');
      head.appendChild(el('span', 'qz-badge ' + kind, badge));
      box.appendChild(head);
      if (answerLine) box.appendChild(el('p', 'qz-answer', answerLine));
      if (body) box.appendChild(el('p', 'qz-body', body));
      if (steps && steps.length) {
        var ol = el('ol', 'qz-steps');
        steps.forEach(function (s) { ol.appendChild(el('li', null, s)); });
        box.appendChild(ol);
      }
      return box;
    }

    function figure(q, card) {
      if (!q.figure) return;
      var fig = el('figure', 'qz-fig', q.figure);
      if (q.figureNote) fig.appendChild(el('figcaption', null, q.figureNote));
      card.appendChild(fig);
    }

    function table(rows) {
      var html = '<table class="qz-table"><thead><tr><th>' + rows.head.join('</th><th>') + '</th></tr></thead><tbody>';
      rows.body.forEach(function (r) {
        html += '<tr><td>' + r.join('</td><td>') + '</td></tr>';
      });
      return html + '</tbody></table>';
    }

    /* ---------- từng loại câu ---------- */
    function renderMcq(q, i, card) {
      var group = el('div', 'qz-opts');
      group.setAttribute('role', 'radiogroup');
      group.setAttribute('aria-label', 'Chọn một đáp án');
      var answered = state.pick[i] != null;

      q.options.forEach(function (text, k) {
        var btn = el('button', 'qz-opt');
        btn.type = 'button';
        btn.setAttribute('role', 'radio');
        btn.appendChild(el('span', 'qz-key', String.fromCharCode(65 + k)));
        btn.appendChild(el('span', null, text));
        btn.setAttribute('aria-checked', state.pick[i] === k ? 'true' : 'false');
        if (answered) {
          btn.setAttribute('aria-disabled', 'true');
          btn.tabIndex = -1;
          if (q.answer === k) btn.classList.add('is-right');
          else if (state.pick[i] === k) btn.classList.add('is-wrong');
        }
        btn.addEventListener('click', function () {
          if (state.pick[i] != null) return;   // chặn ghi nhận trùng
          state.pick[i] = k;
          save();
          render();                            // tự chấm ngay, không cuộn
        });
        group.appendChild(btn);
      });
      card.appendChild(group);

      if (answered) {
        var right = state.pick[i] === q.answer;
        var ans = '<b>Đáp án đúng:</b> ' + String.fromCharCode(65 + q.answer) + '. ' + q.options[q.answer]
          + (right ? '' : ' — bạn chọn ' + String.fromCharCode(65 + state.pick[i]) + '.');
        card.appendChild(solution(right ? 'ok' : 'bad', right ? 'Chính xác' : 'Chưa đúng', ans, q.solution, q.steps));
      } else {
        card.appendChild(el('p', 'qz-hint', 'Chọn một phương án — hệ thống chấm ngay và hiện lời giải.'));
      }
    }

    function renderTf(q, i, card) {
      var rec = state.tf[i] || {};
      var all = tfDone(q, i);
      var wrap = el('div', 'qz-tf');
      var group = el('div');
      group.setAttribute('role', 'group');
      group.setAttribute('aria-label', 'Chọn Đúng hoặc Sai cho từng ý');

      q.items.forEach(function (it, k) {
        var row = el('div', 'qz-tfrow');
        row.setAttribute('role', 'group');
        var text = el('p', 'qz-tftext');
        text.appendChild(el('span', null, it.label || (String.fromCharCode(97 + k) + ')')));
        text.appendChild(el('span', null, it.text));
        row.appendChild(text);

        var btns = el('div', 'qz-tfbtns');
        [true, false].forEach(function (val) {
          var b = el('button', 'qz-tfbtn ' + (val ? 'is-true' : 'is-false'), val ? 'Đúng' : 'Sai');
          b.type = 'button';
          b.setAttribute('aria-pressed', rec[k] === val ? 'true' : 'false');
          if (typeof rec[k] === 'boolean') {
            b.disabled = true;
            row.classList.add(rec[k] === it.answer ? 'is-right' : 'is-wrong');
          }
          b.addEventListener('click', function () {
            if (typeof rec[k] === 'boolean') return;
            var next = state.tf[i] || {};
            next[k] = val;                     // chỉ đổi ý đang bấm
            state.tf[i] = next;
            save();
            render();                          // không cuộn
          });
          btns.appendChild(b);
        });
        row.appendChild(btns);

        if (typeof rec[k] === 'boolean') {
          var why = el('p', 'qz-tfwhy');
          why.innerHTML = '<b>' + (it.answer ? 'Đúng' : 'Sai') + '.</b> ' + it.why;
          row.appendChild(why);
        }
        group.appendChild(row);
      });
      wrap.appendChild(group);
      card.appendChild(wrap);

      if (all) {
        var ok = q.items.every(function (it, k) { return rec[k] === it.answer; });
        card.appendChild(solution(ok ? 'ok' : 'bad', ok ? 'Chính xác cả 4 ý' : 'Chưa đúng hết',
          '<b>' + q.items.filter(function (it) { return it.answer; }).length + '/4 ý đúng.</b> Xem lời giải từng ý ở trên.',
          q.solution, q.steps));
      } else {
        card.appendChild(el('p', 'qz-hint', 'Chọn Đúng hoặc Sai cho từng ý. Mỗi ý được chấm ngay khi bấm.'));
      }
    }

    function renderShort(q, i, card) {
      var rec = state.short[i];
      var form = el('div', 'qz-short');
      var input = el('input', 'qz-input');
      input.type = 'text';
      input.setAttribute('autocomplete', 'off');
      input.setAttribute('inputmode', q.inputmode || 'text');
      input.placeholder = q.placeholder || 'Nhập đáp số…';
      input.setAttribute('aria-label', 'Câu trả lời');
      input.value = rec ? rec.value : (state.text[i] || '');
      if (rec) input.disabled = true;

      var go = el('button', 'qz-btn qz-btn--primary', rec ? 'Đã trả lời' : 'Trả lời');
      go.type = 'button';
      go.disabled = !!rec;

      function submit() {
        if (state.short[i]) return;
        var raw = input.value;
        if (!norm(raw)) { input.focus(); return; }
        var hit = (q.accept || []).some(function (a) { return norm(a) === norm(raw); });
        state.short[i] = { value: raw, ok: hit };
        state.text[i] = raw;
        save();
        render();                              // không cuộn
      }
      go.addEventListener('click', submit);
      input.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') { ev.preventDefault(); submit(); }
      });
      input.addEventListener('input', function () { state.text[i] = input.value; save(); });

      form.appendChild(input);
      form.appendChild(go);
      card.appendChild(form);

      if (rec) {
        var ans = '<b>Đáp số:</b> ' + q.answerText;
        card.appendChild(solution(rec.ok ? 'ok' : 'bad', rec.ok ? 'Chính xác' : 'Chưa đúng', ans,
          q.solution, q.steps));
        card.appendChild(el('p', 'qz-hint', 'Bạn đã trả lời: “' + rec.value + '”.'));
      } else {
        card.appendChild(el('p', 'qz-hint', 'Nhập đáp số rồi bấm Trả lời hoặc nhấn Enter.'));
      }
    }

    function renderEssay(q, i, card) {
      card.appendChild(el('p', 'qz-hint', 'Câu tự luận không chấm điểm tự động. Viết bài vào ô dưới đây, rồi xem gợi ý hoặc đáp án mẫu khi cần.'));

      var area = el('textarea', 'qz-area');
      area.value = state.text[i] || '';
      area.placeholder = 'Viết câu trả lời của bạn…';
      area.setAttribute('aria-label', 'Bài làm tự luận');
      area.addEventListener('input', function () { state.text[i] = area.value; });
      area.addEventListener('blur', save);
      card.appendChild(area);

      if (q.verify) {
        var warn = el('div', 'qz-verify');
        warn.innerHTML = '<b>Cần đối chiếu.</b> ' + q.verify;
        card.appendChild(warn);
      }

      var acts = el('div', 'qz-acts');
      if (q.guide && q.guide.length) {
        var g = el('button', 'qz-btn' + (state.guide[i] ? '' : ' qz-btn--primary'), state.guide[i] ? 'Ẩn gợi ý' : 'Xem gợi ý');
        g.type = 'button';
        g.setAttribute('aria-expanded', state.guide[i] ? 'true' : 'false');
        g.addEventListener('click', function () { state.guide[i] = !state.guide[i]; save(); render(); });
        acts.appendChild(g);
      }
      if (q.answer) {
        var a = el('button', 'qz-btn' + (state.answer[i] ? '' : ' qz-btn--primary'), state.answer[i] ? 'Ẩn đáp án mẫu' : 'Xem đáp án mẫu');
        a.type = 'button';
        a.setAttribute('aria-expanded', state.answer[i] ? 'true' : 'false');
        a.addEventListener('click', function () { state.answer[i] = !state.answer[i]; save(); render(); });
        acts.appendChild(a);
      }
      if (acts.children.length) card.appendChild(acts);

      if (state.guide[i] && q.guide) {
        var box = solution('neutral', 'Gợi ý', null, null, null);
        q.guide.forEach(function (p) {
          box.appendChild(el('p', 'qz-body', '<b>' + p.title + '</b>'));
          box.appendChild(el('p', 'qz-body', p.body));
          if (p.eq) box.appendChild(el('p', 'qz-body', '<code>' + p.eq + '</code>'));
        });
        card.appendChild(box);
      }
      if (state.answer[i] && q.answer) {
        var ab = solution('neutral', 'Đáp án mẫu', null, null, null);
        ab.appendChild(el('p', 'qz-body', q.answer));
        if (q.steps && q.steps.length) {
          var ol = el('ol', 'qz-steps');
          q.steps.forEach(function (s) { ol.appendChild(el('li', null, s)); });
          ab.appendChild(ol);
        }
        card.appendChild(ab);
      }
    }

    function render() {
      var i = cur();
      var q = QUESTIONS[i];
      stage.innerHTML = '';
      var card = el('section', 'qz-card');
      var meta = el('div', 'qz-meta');
      var idx = el('span', 'qz-index', 'Câu ' + (pos + 1) + ' · ' + partLabel(part));
      idx.id = 'qz-heading';
      card.setAttribute('aria-labelledby', 'qz-heading');
      meta.appendChild(idx);
      var kind = { mcq: 'Trắc nghiệm', tf: 'Đúng – Sai', short: 'Trả lời ngắn', essay: 'Tự luận' }[q.type] || 'Câu hỏi';
      meta.appendChild(el('span', 'qz-kind', kind));
      if (q.points) meta.appendChild(el('span', 'qz-kind', fmtPoint(q.points) + ' điểm'));
      card.appendChild(meta);

      card.appendChild(el('p', 'qz-text', q.prompt));
      if (q.passage) card.appendChild(el('div', 'qz-passage', q.passage));
      figure(q, card);
      if (q.table) card.appendChild(el('div', null, table(q.table)));

      if (q.type === 'mcq') renderMcq(q, i, card);
      else if (q.type === 'tf') renderTf(q, i, card);
      else if (q.type === 'short') renderShort(q, i, card);
      else renderEssay(q, i, card);

      /* Tự luận không chấm tự động nên luôn đi tiếp được; các loại còn lại chỉ
         hiện nút khi câu đã được trả lời. */
      if (q.type === 'essay' || isDone(i)) card.appendChild(navRow());

      stage.appendChild(card);
      buildChips();
      syncChrome();
    }

    /* ---------- điều hướng: nơi duy nhất được cuộn ---------- */
    function scrollToStage() {
      var top = stage.getBoundingClientRect().top + window.pageYOffset - 16;
      if (top < 0) top = 0;
      window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' });
    }

    function goTo(p, k) {
      if (p === part && k === pos) return;
      part = p;
      pos = k;
      render();
      scrollToStage();
    }

    function goNext() {
      if (pos < byPart[part].length - 1) goTo(part, pos + 1);
      else if (part < PARTS.length - 1) goTo(part + 1, 0);
    }

    function goPrev() {
      if (pos > 0) goTo(part, pos - 1);
      else if (part > 0) goTo(part - 1, byPart[part - 1].length - 1);
    }

    prevBtn.addEventListener('click', goPrev);
    nextBtn.addEventListener('click', goNext);
    document.addEventListener('keydown', function (ev) {
      var tag = (ev.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || ev.target.isContentEditable) return;
      if (ev.key === 'ArrowRight' && !nextBtn.disabled) goNext();
      else if (ev.key === 'ArrowLeft' && !prevBtn.disabled) goPrev();
    });

    if (data.minutes) {
      var li = document.createElement('li');
      li.textContent = data.minutes + ' phút (không giới hạn khi luyện tập)';
      var facts = document.querySelector('.qz-facts');
      if (facts) facts.appendChild(li);
    }

    buildShuffleControl();
    buildParts();
    render();
  }

  window.BKQuiz = { mount: mount, version: '2' };
})();
