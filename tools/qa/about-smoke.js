#!/usr/bin/env node
/* =========================================================================
   tools/qa/about-smoke.js — cổng tĩnh cho Cosmic Chain + tab All About Me.
   Không cần jsdom, không gọi mạng: kiểm tra tệp và hợp đồng giữa các lớp.
   Chạy: node tools/qa/about-smoke.js
   ========================================================================= */
'use strict';

const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

let failed = 0;
function ok(name, cond, extra) {
    if (cond) { console.log('  PASS ' + name); return; }
    failed++;
    console.log('  FAIL ' + name + (extra ? ' :: ' + extra : ''));
}

console.log('\n[1] Trang /aboutme/');
const page = read('aboutme/index.html');
ok('nạp CSS cosmic', /bk-cosmic\.css\?v=/.test(page));
ok('nạp engine cosmic', /aboutme\/js\/cosmic\.js\?v=|js\/cosmic\.js\?v=/.test(page));
ok('có khung chuỗi + panel + hố đen',
    /id="bkcChain"/.test(page) && /id="bkcPanel"/.test(page) && /id="bkcHole"/.test(page));
ok('có nút Back to home', /Back to home/.test(page) && /href="\.\.\/"/.test(page));
ok('không còn nội dung placeholder [ĐIỀN', !/\[ĐIỀN:/.test(page));
ok('không hardcode số ngôi sao', !/bkc-star[^"]*"\s+data-/.test(page));

console.log('\n[2] Engine Cosmic Chain');
const js = read('aboutme/js/cosmic.js');
ok('đọc bảng about_entries', /\/rest\/v1\/about_entries/.test(js));
ok('chỉ lấy bản published', /status=eq\.published/.test(js));
ok('có 4 pha đường dẫn', /anchors\s*=\s*\[/.test(js) && /smoothPath/.test(js));
ok('vẽ theo scroll bằng dashoffset', /strokeDashoffset/.test(js));
ok('dùng rAF cho scroll', /requestAnimationFrame/.test(js));
ok('có typing engine + caret', /bkc-caret/.test(js) && /requestAnimationFrame\(step\)/.test(js));
ok('dọn typing khi đổi sao', /cancelTyping/.test(js));
ok('có con trỏ ảnh ảo', /dragCursor/.test(js) && /bkcVCursor/.test(js));
ok('hố đen kéo được bằng pointer capture', /setPointerCapture/.test(js));
ok('có vòng lặp quay lại đầu', /collapse\(\)/.test(js) && /scrollTo\(0, 0\)/.test(js));
ok('tôn trọng reduced motion', /prefers-reduced-motion/.test(js));
ok('media lazy', /loading = 'lazy'/.test(js));
ok('không dùng innerHTML', !/innerHTML/.test(js));

console.log('\n[3] Giao diện Founder');
const admin = read('assets/bakhi/bk-founder-about.js');
ok('xuất BKAboutAdmin.render', /BKAboutAdmin\s*=\s*\{\s*render/.test(admin));
ok('dùng adminAction, không gọi Supabase trực tiếp', /BKCloud\.adminAction/.test(admin) && !/createClient/.test(admin));
ok('đủ CRUD + reorder + media', ['about.list', 'about.save', 'about.delete', 'about.reorder', 'about.media.sign']
    .every((a) => admin.includes(a)));
ok('xác nhận trước khi xoá', /confirmBox/.test(admin));
ok('không đọc service role', !/service_role/.test(admin));
const dev = read('assets/bakhi/bk-devboard.js');
ok('tab All About Me có trong devboard', /'aboutme', 'All About Me'/.test(dev));
ok('tab chỉ Founder (bị lọc cho admin)', /t\[0\] !== 'aboutme'/.test(dev));
ok('có renderAbout', /function renderAbout\(pane\)/.test(dev));
ok('founder/index.html nạp mô-đun', /bk-founder-about\.js/.test(read('founder/index.html')));

console.log('\n[4] Dữ liệu & bảo mật');
const mig = read('supabase/migrations/20261226000000_bakhi_v860_about_me.sql');
ok('bảng about_entries + RLS', /create table if not exists public\.about_entries/.test(mig) && /enable row level security/.test(mig));
ok('chỉ đọc published', /using \(status = 'published'\)/.test(mig));
ok('không policy ghi', !/for (insert|update|delete)/i.test(mig.split('storage.buckets')[0]));
ok('bucket about-media công khai', /'about-media', 'about-media', true/.test(mig));
const fn = read('supabase/functions/admin-actions/index.ts');
ok('about.* chỉ Founder', /'about\.list', 'about\.save', 'about\.delete', 'about\.reorder'/.test(fn));
ok('validate media + accent + size', /BAD_MEDIA/.test(fn) && /BAD_ACCENT/.test(fn) && /BAD_SIZE/.test(fn));
ok('signed upload do máy chủ sinh', /createSignedUploadUrl/.test(fn));

const css = read('assets/bakhi/bk-cosmic.css');
ok('CSS có black hole + disk', /\.bkc-hole-disk/.test(css) && /conic-gradient/.test(css));
ok('CSS có reduced/hiệu năng thấp', /prefers-reduced-motion/.test(css) && /data-bk-perf="low"/.test(css));

console.log(failed ? '\n=== ' + failed + ' FAILURE(S) ===' : '\n=== ALL CHECKS PASSED ===');
process.exitCode = failed ? 1 : 0;
