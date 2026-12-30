'use strict';
/**
 * Cổng kiểm tra trang ma trận & bản đặc tả KTCK1 (bk-spec).
 * Tĩnh + jsdom: dựng DOM thật, chạy bk-spec.js và dữ liệu môn, kiểm tra
 * cấu trúc, bộ lọc, cổng đề và cổng khoá môn. Không gọi mạng.
 *
 *   NODE_PATH=/tmp/bktest/node_modules node tools/qa/ck1-spec.js
 */
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const ROOT = path.resolve(__dirname, '../..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

let checks = 0;
let fails = 0;
function ok(cond, msg) {
  checks += 1;
  if (cond) console.log('  ok   ' + msg);
  else { fails += 1; console.log('  FAIL ' + msg); }
}

function dom(page, hlMap) {
  const html = read(page);
  const d = new JSDOM(html, { url: 'https://bakhi.test/' + page.replace(/\\/g, '/'), runScripts: 'outside-only' });
  const w = d.window;
  if (hlMap) w.localStorage.setItem('appHighlightsDataMap', JSON.stringify(hlMap));
  w.BK = { addHistory() {} };
  w.BKAITutor = { calls: [], explain(ctx, mode) { this.calls.push({ ctx, mode }); } };
  return { d, w };
}

function run(w, files) {
  files.forEach((f) => w.eval(read(f)));
}

const PAGES = [
  ['ktck1/hoa/indexhoa.html', 'hoa', 'ktck1/hoa/hoa-spec.js', 'Hóa học'],
  ['ktck1/van/indexmatran.html', 'van', 'ktck1/van/van-spec.js', 'Ngữ văn'],
  ['ktck1/tin/indextin.html', 'tin', 'ktck1/tin/tin-spec.js', 'Tin học']
];

for (const [page, key, dataFile, subject] of PAGES) {
  console.log(page);
  const { d, w } = dom(page, { ['ktck1/' + key]: true });
  run(w, ['assets/bakhi/bk-spec.js', dataFile, 'assets/bakhi/bk-subject-lock.js']);
  w.document.dispatchEvent(new w.Event('DOMContentLoaded'));
  w.BKSpec.mount(key);

  const doc = w.document;
  const qsa = (s) => Array.from(doc.querySelectorAll(s));
  const text = doc.getElementById('bkSpec').textContent;

  ok(w.BK_SUBJECT_LOCKED === undefined, 'môn đang mở: không bị chặn');
  ok(qsa('.bks-title').length === 1 && text.includes(subject), 'có tiêu đề ' + subject);
  ok(qsa('.bks-title')[0].textContent.includes('Lớp 11'), 'tiêu đề ghi Lớp 11');
  ok(text.includes('2026–2027'), 'có năm học 2026–2027');
  ok(qsa('.bks-stat').length >= 5, 'có thẻ thống kê');
  ok(qsa('.bks-chapter').length >= 2, 'ma trận có nhóm chương mở/đóng được');
  ok(qsa('.bks-acc').length >= 3, 'bản đặc tả có mục accordion');
  ok(qsa('.bks-chip').length === 4, 'có 4 nút lọc mức độ');
  ok(!/NaN|undefined/.test(text), 'không lộ NaN/undefined');
  ok(doc.querySelectorAll('.bks-gate button[disabled]').length >= 1, 'nút làm bài bị khoá');
  ok(text.includes('Hiện chưa có đề kiểm tra được phát hành.'), 'nêu đúng thông báo chưa phát hành');
  ok(qsa('.bks-acc__ai').length >= 1, 'có nút Hỏi AI theo phần');
  qsa('.bks-acc__ai')[0].dispatchEvent(new w.Event('click'));
  const call = w.BKAITutor.calls[0];
  ok(!!call && String(call.ctx.subject).includes(subject), 'Hỏi AI gửi đúng môn');
  ok(!!call && call.ctx.lesson.includes('KTCK1'), 'Hỏi AI gửi đúng ngữ cảnh kỳ thi');
  if (key === 'van') {
    const guide = qsa('.bks-guide a');
    ok(guide.length === 1 && guide[0].getAttribute('href') === 'indexvan.html', 'Văn có lối sang trang hướng dẫn giải cũ');
  } else {
    ok(qsa('.bks-guide').length === 0, 'môn không có trang cũ thì không thêm lối thừa');
  }
}

// Thẻ Ngữ Văn ở thư mục KTCK1 trỏ trang ma trận, không trỏ trang hướng dẫn giải cũ
{
  console.log('lối vào Văn ở trang chủ');
  const home = read('index.html');
  ok(/['"]ktck1\/van['"]\s*:\s*['"]indexmatran\.html['"]/.test(home), 'cardRoutes ghi ktck1/van → indexmatran.html');
  ok(/cardRoutes\[configKey\]\s*\|\|/.test(home), 'thẻ môn dùng cardRoutes để chọn tệp');
  ok(/href="\$\{basePath\}\/\$\{sub\.id\}\/\$\{targetFile\}"/.test(home), 'href của thẻ dùng tệp đã chọn');
}

// Bộ lọc mức độ: chọn "Nhận biết" ở trang Văn
{
  console.log('bộ lọc mức độ (Văn)');
  const { w } = dom('ktck1/van/indexmatran.html', { 'ktck1/van': true });
  run(w, ['assets/bakhi/bk-spec.js', 'ktck1/van/van-spec.js', 'assets/bakhi/bk-subject-lock.js']);
  w.BKSpec.mount('van');
  const doc = w.document;
  const before = doc.querySelectorAll('#ma-tran tbody tr').length;
  const chip = Array.from(doc.querySelectorAll('.bks-chip')).find((b) => b.textContent === 'Nhận biết');
  chip.dispatchEvent(new w.Event('click'));
  const after = doc.querySelectorAll('#ma-tran tbody tr').length;
  const levels = Array.from(doc.querySelectorAll('#ma-tran tbody tr')).map((tr) => tr.getAttribute('data-level'));
  ok(before > after && after === 1, 'lọc Nhận biết chỉ còn 1 dòng (' + before + ' → ' + after + ')');
  ok(levels.every((l) => l === 'nb'), 'mọi dòng sau lọc đều là nhận biết');
  ok(chip.getAttribute('aria-pressed') === 'true', 'nút lọc giữ aria-pressed');
}

// Số liệu Tin: 7 bài, đủ lệnh hỏi theo bảng phân bổ
{
  console.log('số liệu Tin học');
  const { w } = dom('ktck1/tin/indextin.html', { 'ktck1/tin': true });
  run(w, ['assets/bakhi/bk-spec.js', 'ktck1/tin/tin-spec.js', 'assets/bakhi/bk-subject-lock.js']);
  w.BKSpec.mount('tin');
  const doc = w.document;
  const topicRows = doc.querySelectorAll('.bks-table tbody tr');
  const data = w.BK_SPEC.tin;
  const sum = data.topics.reduce((n, t) => n + t.prompts, 0);
  ok(sum === 40, 'bảng phân bổ bài cộng đúng 40 lệnh (' + sum + ')');
  ok(data.topics.length === 7, 'có 7 bài trong phân bổ');
  ok(doc.body.textContent.includes('Đề mẫu ôn tập'), 'có mục Đề mẫu ôn tập');
  const mock = Array.from(doc.querySelectorAll('.bks-gate')).find((g) => g.textContent.includes('Đề mẫu ôn tập'));
  const mockLink = mock && mock.querySelector('a.bks-btn[href="de-mau/de-mau.html"]');
  ok(!!mock && !!mockLink && !mock.querySelector('button[disabled]'), 'đề mẫu đã phát hành có lối mở');
  ok(topicRows.length >= 7, 'bảng hiển thị đủ dòng');
}

// Cổng khoá môn: highlight false ⇒ chặn, dù vào thẳng URL
{
  console.log('cổng khoá môn');
  const { w } = dom('ktck1/hoa/indexhoa.html', { 'ktck1/hoa': false });
  run(w, ['assets/bakhi/bk-spec.js', 'ktck1/hoa/hoa-spec.js', 'assets/bakhi/bk-subject-lock.js']);
  w.document.dispatchEvent(new w.Event('DOMContentLoaded'));
  const doc = w.document;
  ok(w.BK_SUBJECT_LOCKED === true, 'đánh dấu bị khoá');
  ok(doc.querySelectorAll('.bks-lock').length === 1, 'hiện khung khoá');
  ok(doc.body.textContent.includes('Môn này chưa mở'), 'nêu lý do khoá');
  ok(doc.querySelectorAll('.bks-chapter').length === 0, 'không dựng ma trận khi bị khoá');
}

// Cổng đường dẫn làm bài
for (const [file, subject] of [
  ['ktck1/hoa/de-thi/index.html', 'Hóa học 11'],
  ['ktck1/van/de-thi/index.html', 'Ngữ văn 11'],
  ['ktck1/tin/de-thi/index.html', 'Tin học 11']
]) {
  console.log(file);
  const { w } = dom(file, null);
  w.BK_EXAM_ROUTE = { subject, status: 'draft', hub: '../' };
  run(w, ['assets/bakhi/bk-exam-gate.js']);
  const doc = w.document;
  ok(doc.body.textContent.includes('Hiện chưa có đề kiểm tra được phát hành.'), 'chặn khi đề nháp');
  ok(doc.querySelectorAll('.gate-btn').length === 1, 'có lối về trang môn học');
  ok(!doc.querySelector('.gate-box').textContent.includes('Bắt đầu'), 'không có nút bắt đầu khi chưa phát hành');
}

console.log('\n' + (fails ? fails + ' mục CHƯA ĐẠT / ' + checks : 'Tất cả ' + checks + ' kiểm tra đều đạt.'));
process.exit(fails ? 1 : 0);
