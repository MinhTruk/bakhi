#!/usr/bin/env node
/**
 * Bá Khí — QA: mô-đun xáo trộn dùng chung + ngân hàng câu hỏi Tin học 11.
 *
 * Tĩnh, không cần jsdom, không gọi mạng.
 *   node tools/qa/tin11-quiz.js
 *
 * Cổng kiểm tra:
 *   1. bk-shuffle.js: Fisher-Yates, không sửa đầu vào, giữ nguyên tập phần tử.
 *   2. Đáp án đúng đi theo phương án sau khi xáo trộn (id phương án).
 *   3. Dữ liệu cũ dùng chỉ số vẫn đúng sau khi xáo trộn.
 *   4. Ngân hàng Tin 11: 31 câu, id duy nhất, 4 phương án/câu, đáp án tồn tại.
 *   5. Trang kết nối đúng mô-đun, ngân hàng, BK.practice, AI Tutor; không có timer.
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const SHUFFLE = path.join(ROOT, 'assets', 'bakhi', 'bk-shuffle.js');
const BANK = path.join(ROOT, 'kttx', 'ck1', 'tin', 'tin-questions.js');
const PAGE = path.join(ROOT, 'kttx', 'ck1', 'tin', 'indextin.html');

let failed = 0;
function ok(name, pass, detail) {
  if (pass) {
    console.log('  ok   ' + name);
  } else {
    failed++;
    console.log('  FAIL ' + name + (detail ? ' — ' + detail : ''));
  }
}
function load(file, globalName) {
  const src = fs.readFileSync(file, 'utf8');
  const win = {};
  new Function('window', src)(win);
  return win[globalName];
}

/* ------------------------------- 1. module ------------------------------- */
console.log('bk-shuffle.js');
const SH = load(SHUFFLE, 'BKShuffle');
ok('xuất shuffleArray/shuffleQuestions/shuffleOptions',
  !!SH && typeof SH.shuffleArray === 'function' &&
  typeof SH.shuffleQuestions === 'function' && typeof SH.shuffleOptions === 'function');

const base = [1, 2, 3, 4, 5, 6, 7, 8];
const copy = base.slice();
let sameSet = true;
let noChange = true;
let lengths = true;
for (let i = 0; i < 400; i++) {
  const out = SH.shuffleArray(base);
  if (out.length !== base.length) lengths = false;
  if (out.slice().sort((a, b) => a - b).join(',') !== base.join(',')) sameSet = false;
  if (out.join(',') === base.join(',')) noChange = false;
}
ok('không mất hay thêm phần tử', lengths && sameSet);
ok('thứ tự thực sự thay đổi', noChange);
ok('không sửa mảng gốc', base.join(',') === copy.join(','));
ok('mảng rỗng không lỗi', Array.isArray(SH.shuffleArray([])) && SH.shuffleArray([]).length === 0);
ok('đầu vào không hợp lệ trả mảng rỗng', SH.shuffleArray(null).length === 0 && SH.shuffleArray('abc').length === 0);

const qs = [
  { id: 'a', options: [{ id: 'a1' }, { id: 'a2' }, { id: 'a3' }], answer: 'a2' },
  { id: 'b', options: [{ id: 'b1' }, { id: 'b2' }, { id: 'b3' }], answer: 'b3' }
];
const qsCopy = JSON.stringify(qs);
let answerOk = true;
let idsOk = true;
for (let i = 0; i < 300; i++) {
  const out = SH.shuffleQuestions(qs);
  if (out.length !== qs.length) idsOk = false;
  out.forEach((q) => {
    if (!q.options.some((o) => o.id === q.answer)) answerOk = false;
    if (q.id !== qs.find((x) => x.id === q.id).id) idsOk = false;
    const ids = q.options.map((o) => o.id).sort().join(',');
    if (ids !== qs.find((x) => x.id === q.id).options.map((o) => o.id).sort().join(',')) idsOk = false;
  });
}
ok('id câu và tập id phương án giữ nguyên', idsOk);
ok('đáp án đúng luôn tồn tại sau xáo trộn câu', answerOk);
ok('không sửa ngân hàng gốc', JSON.stringify(qs) === qsCopy);

const legacy = { id: 'L', options: ['x', 'y', 'z'], answer: 0 };
let legacyOk = true;
for (let i = 0; i < 200; i++) {
  const out = SH.shuffleOptions(legacy);
  if (out.options[out.answer] !== 'x') legacyOk = false;
}
ok('dữ liệu cũ dùng chỉ số: đáp án vẫn đúng', legacyOk);
ok('shuffleOptions không sửa câu gốc', legacy.answer === 0 && legacy.options.join(',') === 'x,y,z');
ok('shuffleOptions(null) trả null', SH.shuffleOptions(null) === null);

/* ------------------------------- 2. dữ liệu ------------------------------ */
console.log('tin-questions.js');
const bank = load(BANK, 'BKTIN11_QUIZ');
ok('có ngân hàng', !!bank && Array.isArray(bank.questions));
const list = (bank && bank.questions) || [];
ok('đủ 31 câu', list.length === 31, 'có ' + list.length);

const seen = {};
let dup = '';
let badOptions = '';
let badAnswer = '';
let badExplain = '';
let badGroup = '';
const groupIds = ((bank && bank.groups) || []).map((g) => g.id);
list.forEach((q) => {
  if (seen[q.id]) dup = q.id;
  seen[q.id] = 1;
  if (!Array.isArray(q.options) || q.options.length !== 4) badOptions += ' ' + q.id;
  else if (new Set(q.options.map((o) => o.id)).size !== 4) badOptions += ' ' + q.id;
  if (!q.options.some((o) => o.id === q.answer)) badAnswer += ' ' + q.id;
  if (!q.explanation || q.explanation.length < 15) badExplain += ' ' + q.id;
  if (groupIds.indexOf(q.group) < 0) badGroup += ' ' + q.id;
});
ok('id câu duy nhất', !dup, dup);
ok('mỗi câu đủ 4 phương án với id riêng', !badOptions, badOptions.trim());
ok('đáp án là id phương án có thật', !badAnswer, badAnswer.trim());
ok('mọi câu có lời giải', !badExplain, badExplain.trim());
ok('mọi câu thuộc một nhóm đã khai báo', !badGroup, badGroup.trim());

const counts = {};
list.forEach((q) => { counts[q.group] = (counts[q.group] || 0) + 1; });
ok('đủ 5 nhóm kiến thức', groupIds.length === 5 && groupIds.every((g) => counts[g] > 0),
  JSON.stringify(counts));

/* Xáo trộn toàn bộ ngân hàng: không mất câu, không trùng, đáp án đúng đổi vị trí. */
let bankShuffleOk = true;
for (let i = 0; i < 100; i++) {
  const out = SH.shuffleQuestions(list);
  if (out.length !== list.length) bankShuffleOk = false;
  if (new Set(out.map((q) => q.id)).size !== list.length) bankShuffleOk = false;
  out.forEach((q) => { if (!q.options.some((o) => o.id === q.answer)) bankShuffleOk = false; });
}
ok('xáo trộn cả ngân hàng: không mất, không trùng, đáp án đúng', bankShuffleOk);

/* ------------------------------- 3. trang -------------------------------- */
console.log('indextin.html');
const page = fs.readFileSync(PAGE, 'utf8');
ok('nạp bk-shuffle.js', /assets\/bakhi\/bk-shuffle\.js/.test(page));
ok('nạp tin-questions.js', /tin-questions\.js/.test(page));
ok('dùng BK.practice để ghi Trung tâm học tập', /BK\.practice\s*\(/.test(page));
ok('dùng BK.addHistory cho lịch sử học tập', /BK\.addHistory\s*\(/.test(page));
ok('dùng BKAITutor.explain cho Hỏi AI', /BKAITutor\.explain\s*\(/.test(page));
ok('nạp bk-exam.css dùng chung', /bk-exam\.css/.test(page));
ok('không có timer/đếm ngược', !/setInterval|countdown|đếm ngược/i.test(page));
ok('không có innerHTML với dữ liệu câu hỏi', !/innerHTML\s*=\s*[^;'"]*\b(q|question|prompt)\b/i.test(page));
ok('hiển thị một câu mỗi bước', /S\.order\[S\.index\]/.test(page) && !/forEach\(renderQuestion/.test(page));
ok('khoá chọn lại sau khi trả lời', /if \(S\.answers\[qid\]\) return;/.test(page));

if (failed) {
  console.log('\n' + failed + ' kiểm tra thất bại.');
  process.exit(1);
}
console.log('\nTất cả kiểm tra đều đạt.');
