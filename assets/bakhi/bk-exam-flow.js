/* =========================================================================
   Bá Khí — bk-exam-flow.js
   Bố cục CHUNG cho phần “Câu trước / Câu sau” của mọi trang làm bài.

   Yêu cầu (chủ dự án, 2026-12-27):
   - Trả lời xong mới hiện cặp nút Câu trước / Câu sau.
   - Cặp nút nằm NGAY DƯỚI phần đáp án đúng + giải thích.
   - Chưa trả lời: dùng thanh câu hỏi ở trên (chip / tab / dãy số câu).

   Cách làm: không sửa dữ liệu câu hỏi, không viết lại bộ máy của trang. Mô-đun
   chỉ DI CHUYỂN đúng hai nút mà trang đã dựng, nên mọi trình xử lý sự kiện của
   trang (addEventListener hay onclick) vẫn chạy như cũ.

   Trang dùng `bk-quiz.js` tự dựng bố cục này trong bộ máy chung → mô-đun bỏ qua.
   ========================================================================= */
(function () {
  'use strict';
  if (window.BKExamFlow) return;

  /* Khối đáp án + lời giải của các bộ máy đang dùng trong repo. */
  var REVEAL = [
    '.sol', '.qz-sol', '#explain', '#feedback', '#explanation',
    '.explanation', '.sol-box', '.feedback',
    '[id^="mcq-feedback"]', '[id^="tf-feedback"]'
  ].join(',');
  /* Thanh câu hỏi ở trên: chỉ ẩn cặp nút khi chưa trả lời nếu có thanh này,
     để không bao giờ lấy mất đường chuyển câu duy nhất của trang. */
  var TOPBAR = '#chips, .qz-chips, #parts, .qz-parts, [id$="-dots"], [id*="dots"], .dots';

  var raf = 0;

  /* Có thanh câu hỏi ở trên không? Chip chữ số, tab phần, dãy số câu đều tính.
     Chỉ khi có mới được ẩn cặp nút lúc chưa trả lời — không lấy mất đường duy
     nhất để chuyển câu của trang. */
  function hasTopNav() {
    if (document.querySelector(TOPBAR)) return true;
    if (document.querySelector('[role="tab"], .qz-chip')) return true;
    var all = document.querySelectorAll('button, a');
    var digits = 0;
    for (var i = 0; i < all.length; i++) {
      if (all[i].closest('.bk-flow-nav')) continue;
      if (!/^\d{1,3}$/.test((all[i].textContent || '').trim())) continue;
      if (++digits >= 2) return true;
    }
    return false;
  }

  function visible(el) {
    if (!el || !el.isConnected || el.hidden) return false;
    var style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') return false;
    return el.getClientRects().length > 0;
  }

  function label(el) {
    return (el.textContent || '').replace(/\s+/g, ' ').trim();
  }

  /* Tìm cặp nút điều hướng của trang: ưu tiên id quen dùng, rồi tới nhãn chữ. */
  function findNav() {
    var prev = document.getElementById('prevBtn');
    var next = document.getElementById('nextBtn');
    if (!visible(prev) || !visible(next)) {
      var all = document.querySelectorAll('button, a[role="button"]');
      prev = null;
      next = null;
      for (var i = 0; i < all.length; i++) {
        var el = all[i];
        if (el.closest('.bk-flow-nav') || !visible(el)) continue;
        var t = label(el);
        if (!prev && /câu trước$/i.test(t)) { prev = el; continue; }
        if (!next && /câu (sau|tiếp)/i.test(t)) next = el;
      }
    }
    return prev && next ? { prev: prev, next: next } : null;
  }

  /* Khối đáp án + giải thích đang hiện; lấy khối CUỐI trong tài liệu. */
  function findReveal() {
    var list = document.querySelectorAll(REVEAL);
    var best = null;
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (!visible(el) || label(el).length < 12) continue;
      best = el;
    }
    return best;
  }

  function row() { return document.querySelector('.bk-flow-nav'); }

  function ensureRow(after) {
    var box = row();
    if (!box) {
      box = document.createElement('div');
      box.className = 'bk-flow-nav';
      box.setAttribute('role', 'group');
      box.setAttribute('aria-label', 'Điều hướng câu hỏi');
    }
    if (after.nextSibling !== box) after.parentNode.insertBefore(box, after.nextSibling);
    return box;
  }

  /* Khung cũ không còn nút thì ẩn đi để không còn hàng trống; còn nút khác
     (ví dụ “Về tổng kết”) thì để nguyên. */
  function tidy(source) {
    if (!source || source === row() || !source.classList) return;
    if (source.children.length || (source.textContent || '').trim()) return;
    source.classList.add('bk-flow-nobox');
  }

  function apply() {
    if (window.BKQuiz) return;                 /* bộ máy chung đã tự dựng bố cục */
    var nav = findNav();
    if (!nav) return;

    var reveal = findReveal();
    if (reveal) {
      var source = nav.prev.parentNode === nav.next.parentNode ? nav.prev.parentNode : null;
      var box = ensureRow(reveal);
      box.appendChild(nav.prev);
      box.appendChild(nav.next);
      nav.prev.classList.remove('bk-flow-off');
      nav.next.classList.remove('bk-flow-off');
      tidy(source);
      return;
    }

    /* Chưa trả lời: bỏ hàng chung, trả nút về khung của trang. */
    var old = row();
    if (old) {
      var home = old.previousElementSibling;
      while (old.firstChild) old.parentNode.insertBefore(old.firstChild, old);
      old.remove();
      if (home) tidy(home);
    }
    if (hasTopNav()) {
      nav.prev.classList.add('bk-flow-off');
      nav.next.classList.add('bk-flow-off');
    } else {
      nav.prev.classList.remove('bk-flow-off');
      nav.next.classList.remove('bk-flow-off');
    }
  }

  function schedule() {
    if (raf) return;
    raf = window.requestAnimationFrame(function () { raf = 0; apply(); });
  }

  function init() {
    if (window.BKQuiz) return;
    schedule();
    document.addEventListener('click', schedule, true);
    document.addEventListener('change', schedule, true);
    document.addEventListener('keyup', schedule, true);
    new MutationObserver(schedule).observe(document.body, {
      childList: true, subtree: true, attributes: true,
      attributeFilter: ['class', 'hidden', 'style', 'disabled']
    });
  }

  window.BKExamFlow = { refresh: schedule, version: '1' };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
