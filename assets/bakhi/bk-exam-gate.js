/* ---------------------------------------------------------------------------
   bk-exam-gate — cổng vào đường dẫn làm bài. Mỗi trang đặt:
   window.BK_EXAM_ROUTE = { subject:'Hóa học', status:'draft|published|closed',
                            hub:'../', message:'...' }
   Không có đề published ⇒ không mở được màn hình làm bài.
   --------------------------------------------------------------------------- */
(function () {
  'use strict';
  var cfg = window.BK_EXAM_ROUTE || {};
  var host = document.getElementById('bkGate');
  if (!host) return;

  var state = cfg.status || 'draft';
  var title, text;
  if (state === 'published') {
    title = 'Đề đã phát hành';
    text = 'Quay lại trang môn học để bắt đầu làm bài.';
  } else if (state === 'closed') {
    title = 'Đề đã đóng';
    text = 'Đề này không nhận lượt làm bài mới.';
  } else {
    title = 'Hiện chưa có đề kiểm tra được phát hành.';
    text = cfg.message || 'Đề đang ở trạng thái nháp. Khi giáo viên phát hành, đường dẫn này sẽ mở màn hình làm bài.';
  }

  var link = document.createElement('a');
  link.className = 'gate-btn';
  link.href = cfg.hub || '../';
  link.textContent = state === 'published' ? 'Về trang môn học' : '← Về trang ma trận & đặc tả';

  host.innerHTML = '';
  var box = document.createElement('div');
  box.className = 'gate-box';
  box.innerHTML =
    '<div class="gate-ico" aria-hidden="true">🔒</div>' +
    '<h1></h1><p></p>';
  box.querySelector('h1').textContent = (cfg.subject ? cfg.subject + ' · ' : '') + title;
  box.querySelector('p').textContent = text;
  box.appendChild(link);

  var note = document.createElement('p');
  note.className = 'gate-note';
  note.textContent = 'Trang này kiểm tra trạng thái đề. Không có đề chính thức thì không mở màn hình làm bài.';
  box.appendChild(note);
  host.appendChild(box);
})();
