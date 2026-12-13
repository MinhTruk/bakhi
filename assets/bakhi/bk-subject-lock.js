/* ---------------------------------------------------------------------------
   bk-subject-lock — chặn truy cập trực tiếp trang môn chưa mở.
   Dùng ĐÚNG khoá highlight của trang chủ (localStorage.appHighlightsDataMap),
   không tạo hệ quyền thứ hai. Khoá không có trong map ⇒ coi như mở.
   Lưu ý: đây là cổng phía trình duyệt, cùng mức với khoá hiện có của trang chủ.
   --------------------------------------------------------------------------- */
(function () {
  'use strict';
  var key = document.documentElement.getAttribute('data-bk-subject');
  if (!key) return;

  var open = true;
  try {
    var map = JSON.parse(localStorage.getItem('appHighlightsDataMap') || '{}');
    if (map && Object.prototype.hasOwnProperty.call(map, key)) open = map[key] !== false;
  } catch (e) { /* dữ liệu hỏng: giữ mở, không chặn oan */ }

  if (open) return;
  window.BK_SUBJECT_LOCKED = true;

  function build() {
    var host = document.getElementById('bkSpec');
    if (!host) return;
    host.classList.add('bks');
    host.textContent = '';
    var wrap = document.createElement('div');
    wrap.className = 'bks-wrap';
    wrap.innerHTML =
      '<div class="bks-lock">' +
        '<div class="bks-lock__ico" aria-hidden="true">🔒</div>' +
        '<h1>Môn này chưa mở</h1>' +
        '<p>Trang chưa được mở khoá từ trang chủ. Mở khoá ở khu vực môn học, sau đó quay lại trang này.</p>' +
        '<a class="bks-btn bks-btn--primary" href="../../../index.html">← Về trang chủ</a>' +
      '</div>';
    host.appendChild(wrap);
    host.hidden = false;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
