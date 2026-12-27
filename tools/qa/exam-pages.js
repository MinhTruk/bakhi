#!/usr/bin/env node
/**
 * Bá Khí 9.6.2 — QA tĩnh cho bố cục trang làm bài.
 *
 *   1. assets/bakhi/bk-exam.css tồn tại và chứa các quy tắc bố cục chính.
 *   2. Mọi trang làm bài trong các thư mục nội dung nạp đúng một lần, có ?v=.
 *   3. index của môn và các trang chỉ đọc (NON_EXAM) không nạp.
 *   4. docs/EXAM_PAGES.md tồn tại và AGENTS.md trỏ tới nó.
 *
 * Chạy: node tools/qa/exam-pages.js
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const CSS_REL = 'assets/bakhi/bk-exam.css';
const NON_EXAM = new Set([
  'kttx/gk1/sinh/tuduy.html',
  'kttx/gk1/van/van_118.html',
  'kttx/gk1/van/van_119.html',
  'kttx/gk1/van/pht_tranggiang.html',
  'ktgk1/van/matran.html',
  'ktgk1/van/van.html',
  'ktgk1/ly/congthuc.html'
]);

let failures = 0;
function ok(name, cond, extra) {
  if (cond) console.log('  PASS ' + name);
  else { failures++; console.log('  FAIL ' + name + (extra ? ' :: ' + extra : '')); }
}
function read(rel) { return fs.readFileSync(path.join(ROOT, rel), 'utf8'); }
function exists(rel) { return fs.existsSync(path.join(ROOT, rel)); }

function practicePages() {
  const out = [];
  for (const root of ['kttx', 'ktgk1', 'ktgk2', 'ktck1', 'ktck2']) {
    const start = path.join(ROOT, root);
    if (!fs.existsSync(start)) continue;
    (function walk(dir) {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, e.name);
        if (e.isDirectory()) walk(full);
        else if (/\.html$/i.test(e.name)) out.push(path.relative(ROOT, full).split(path.sep).join('/'));
      }
    })(start);
  }
  return out.sort();
}

console.log('\n== 1. CSS dùng chung ==');
const css = exists(CSS_REL) ? read(CSS_REL) : '';
ok('có assets/bakhi/bk-exam.css', !!css);
ok('một bề rộng duy nhất (960px)', /--bkx-max:\s*960px/.test(css));
/* Thanh trên cùng của shell (.bk-chrome) bị loại khỏi mọi luật của trang làm
   bài; selector hiện hành là `body > header:not(.bk-chrome)`. */
ok('header dính', /body > header:not\(\.bk-chrome\)\s*\{[\s\S]{0,200}?position: sticky/.test(css));
ok('thẻ + nút + ô nhập dùng chung', /main section/.test(css) && /main button,\s*\nbody > header:not\(\.bk-chrome\) button/.test(css) && /main textarea/.test(css));
ok('màu nhấn lấy từ token', /--bkx-accent:\s*var\(--bk-brand/.test(css));
ok('tôn trọng giảm chuyển động', /@media \(prefers-reduced-motion: reduce\)/.test(css));

console.log('\n== 2. Trang nào nhận CSS ==');
const version = (read('assets/bakhi/bk-version.js').match(/app:\s*'([^']+)'/) || [])[1] || '';
const pages = practicePages();
/* kttx/ck1/tin/indextin.html là trang làm bài thật dù tên bắt đầu bằng index. */
const EXAM_INDEX_OK = new Set(['kttx/ck1/tin/indextin.html']);
const isIndex = (rel) => /(^|\/)index[^/]*\.html$/i.test(rel) && !EXAM_INDEX_OK.has(rel);
const missing = [];
const extra = [];
const badVersion = [];
for (const rel of pages) {
  const html = read(rel);
  const count = (html.match(/assets\/bakhi\/bk-exam\.css/g) || []).length;
  const shouldLoad = !isIndex(rel) && !NON_EXAM.has(rel);
  if (shouldLoad && count !== 1) missing.push(rel + ' (' + count + ')');
  if (!shouldLoad && count) extra.push(rel);
  if (count === 1 && version && !new RegExp('bk-exam\\.css\\?v=' + version.replace(/\./g, '\\.')).test(html)) {
    badVersion.push(rel);
  }
}
ok('mọi trang làm bài nạp đúng một lần', missing.length === 0, missing.join(', '));
ok('index và trang chỉ đọc không nạp', extra.length === 0, extra.join(', '));
ok('tham chiếu có ?v= hiện hành', badVersion.length === 0, badVersion.join(', '));

console.log('\n== 3. Hợp đồng tính năng ==');
const doc = exists('docs/EXAM_PAGES.md') ? read('docs/EXAM_PAGES.md') : '';
ok('có docs/EXAM_PAGES.md', !!doc);
ok('nêu đủ bốn cơ chế', ['cơ chế từng câu', 'Xáo trộn', 'Chấm bài', 'Trung tâm học tập']
  .every((s) => doc.toLowerCase().includes(s.toLowerCase())));
ok('AGENTS.md trỏ tới tài liệu', /docs\/EXAM_PAGES\.md/.test(read('AGENTS.md')));

console.log('\n' + (failures ? '=== ' + failures + ' CHECK(S) FAILED ===' : '=== ALL CHECKS PASSED ==='));
process.exit(failures ? 1 : 0);
