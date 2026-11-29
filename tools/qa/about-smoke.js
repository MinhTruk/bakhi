#!/usr/bin/env node
/* =========================================================================
   tools/qa/about-smoke.js — cổng tĩnh cho Cosmic Chain 3D + tab All About Me.
   Không cần jsdom, không gọi mạng: kiểm tra tệp và hợp đồng giữa các lớp.
   Chạy: node tools/qa/about-smoke.js
   ========================================================================= */
'use strict';

const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(ROOT, p));

let failed = 0;
function ok(name, cond, extra) {
    if (cond) { console.log('  PASS ' + name); return; }
    failed++;
    console.log('  FAIL ' + name + (extra ? ' :: ' + extra : ''));
}

console.log('\n[1] Trang /aboutme/ — vỏ ứng dụng 3D');
const page = read('aboutme/index.html');
ok('nạp CSS cosmic', /bk-cosmic\.css\?v=/.test(page));
ok('có canvas WebGL + lớp phủ chữ', /id="bkcCanvas"/.test(page) && /id="bkcPanel"/.test(page));
ok('import map trỏ Three.js nội bộ', /importmap/.test(page) && /"three"\s*:\s*"\.\.\/assets\/vendor\/three\.module\.min\.js"/.test(page));
ok('nạp engine dạng module', /type="module"\s+src="js\/cosmic\.js\?v=/.test(page));
ok('có dock sao + HUD hố đen + fallback', /id="bkcDock"/.test(page) && /id="bkcHoleUI"/.test(page) && /id="bkcFallback"/.test(page));
ok('có Back to home', /Back to home/.test(page) && /href="\.\.\/"/.test(page));
ok('có nút thoát hố đen (không phụ thuộc Esc)', /id="bkcDevour"/.test(page) && /id="bkcReplay"/.test(page));
ok('không còn chuỗi SVG 2D cũ', !/id="bkcPath"|id="bkcStars"|bkc-path-glow/.test(page));
ok('không còn nội dung placeholder [ĐIỀN', !/\[ĐIỀN:/.test(page));
ok('không hardcode danh sách sao', !/data-star-index=/.test(page));

console.log('\n[2] Thư viện 3D & kiến trúc mô-đun');
ok('Three.js được vendor trong repo', exists('assets/vendor/three.module.min.js'));
const three = read('assets/vendor/three.module.min.js');
ok('Three.js r170 + giấy phép MIT', /const t="17\d"/.test(three) && /SPDX-License-Identifier: MIT/.test(three));
['aboutme/js/cosmic/stage.js', 'aboutme/js/cosmic/deepspace.js', 'aboutme/js/cosmic/chain.js',
 'aboutme/js/cosmic/blackhole.js', 'aboutme/js/cosmic/media.js', 'aboutme/js/cosmic/hud.js',
 'aboutme/js/cosmic/data.js', 'aboutme/js/cosmic/quality.js', 'aboutme/js/cosmic/textures.js',
 'aboutme/js/cosmic/utils.js'].forEach((f) => ok('mô-đun ' + f.split('/').pop(), exists(f)));

const main = read('aboutme/js/cosmic.js');
ok('chỉ một vòng lặp rAF', (main.match(/function frame\(/g) || []).length === 1 && /if \(S\.raf\) cancelAnimationFrame/.test(main));
ok('cuộn dọc → tiến trình ngang', /window\.scrollY \/ maxScroll\(\)/.test(main) && /camX/.test(main) && /progress/.test(main));
ok('camera đi theo trục X và khoá tiêu điểm', /FOCUS/.test(main) && /camera\.position\.copy\(S\.camPos\)/.test(main));
ok('đảo cuộn khôi phục sao trước', /setActive\(best\)/.test(main) && /hud\.showPanel/.test(main));
ok('cuối chuỗi kích hoạt biến đổi hố đen', /beginTransform\(\)/.test(main) && /enterHole\(\)/.test(main));
ok('hút vào rồi quay lại đầu trang', /beginAbsorb\(\)/.test(main) && /resetToStart\(\)/.test(main) && /scrollTo\(0, 0\)/.test(main));
ok('kéo khác bấm (ngưỡng di chuyển)', /moved < 8/.test(main) && /pointerId/.test(main) && /setPointerCapture/.test(main));
ok('raycast chọn sao thông tin và tâm hố đen', /intersectObjects\(blackhole\.infoHits/.test(main) && /hitHorizon/.test(main));
ok('tôn trọng reduced motion', /reducedMotion/.test(main) && /S\.reduce/.test(main));
ok('tạm dừng khi tab ẩn', /document\.hidden/.test(main));
ok('huỷ tài nguyên khi rời trang', /pagehide/.test(main) && /disposeTextures/.test(main) && /stage\.dispose/.test(main));
ok('không dùng innerHTML', !/innerHTML/.test(main));

const stage = read('aboutme/js/cosmic/stage.js');
ok('một renderer, hậu kỳ tự viết', /new THREE\.WebGLRenderer/.test(stage) && /rtScene/.test(stage) && /rtBloomA/.test(stage));
ok('có bright/blur/composite + tone map', /BRIGHT_FRAG/.test(stage) && /BLUR_FRAG/.test(stage) && /COMPOSITE_FRAG/.test(stage));
ok('lensing bằng shader + quầng photon', /lensUV/.test(stage) && /uLens/.test(stage) && /uRing/.test(stage));
ok('render target nửa nổi, dispose đúng', /HalfFloatType/.test(stage) && /\.dispose\(\)/.test(stage));

const chain = read('aboutme/js/cosmic/chain.js');
ok('đường cong 3D + ống sáng', /CatmullRomCurve3/.test(chain) && /TubeGeometry/.test(chain));
ok('số sao sinh từ dữ liệu, không hardcode', /entries\.length/.test(chain) && /createChain\(entries/.test(chain));
ok('mỗi sao có lõi/quầng/hạt riêng', /star_size/.test(chain) && /aAccent|accentOf/.test(chain) && /aRadius/.test(chain));
ok('sụp chuỗi bằng shader + nội suy', /setCollapse/.test(chain) && /uCollapse/.test(chain));

const hole = read('aboutme/js/cosmic/blackhole.js');
ok('chân trời đen tuyệt đối', /SphereGeometry\(HORIZON/.test(hole) && /0x000000/.test(hole));
ok('đĩa bồi tụ nhiều lớp + noise', /RingGeometry/.test(hole) && /fbm\(/.test(hole) && /diskLayers/.test(hole));
ok('cung bị bẻ cong trên/dưới', /Math\.PI \/ 2/.test(hole) && /RingGeometry\(6\.1, 10\.2/.test(hole));
ok('bụi xoáy vào tâm', /mod\(aRadius - uTime/.test(hole));
ok('sao thông tin quay quanh, chọn được', /infoHits/.test(hole) && /select\(/.test(hole) && /baseAngle/.test(hole));

const media = read('aboutme/js/cosmic/media.js');
ok('ảnh/GIF/video thành texture 3D', /TextureLoader/.test(media) && /CanvasTexture/.test(media) && /VideoTexture/.test(media));
ok('giữ tỉ lệ gốc', /boundsFor/.test(media) && /aspect/.test(media));
ok('chỉ tải khi mở, huỷ khi đóng', /function show/.test(media) && /function hide/.test(media) && /dispose\(\)/.test(media));

const hud = read('aboutme/js/cosmic/hud.js');
ok('gõ chữ + caret + bỏ qua', /graphemes/.test(hud) && /finishTyping/.test(hud) && /is-done/.test(hud));
ok('huỷ gõ khi đổi sao', /cancelTyping/.test(hud) && /typingToken/.test(hud));
ok('nhãn 3D nối với DOM', /setLabelPositions/.test(hud) && /translate3d/.test(hud));
ok('trạng thái rỗng/lỗi/fallback', /showState/.test(hud) && /showFallback/.test(hud));

console.log('\n[3] Giao diện Founder');
const admin = read('assets/bakhi/bk-founder-about.js');
ok('xuất BKAboutAdmin.render', /BKAboutAdmin\s*=\s*\{\s*render/.test(admin));
ok('dùng adminAction, không gọi Supabase trực tiếp', /BKCloud\.adminAction/.test(admin) && !/createClient/.test(admin));
ok('đủ CRUD + reorder + media', ['about.list', 'about.save', 'about.delete', 'about.reorder', 'about.media.sign']
    .every((a) => admin.includes(a)));
ok('xác nhận trước khi xoá', /confirmBox/.test(admin));
ok('không đọc service role', !/service_role/.test(admin));
ok('xem trước hành trình + hố đen 3D', /openPreview\('journey'/.test(admin) && /openPreview\('hole'/.test(admin));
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
ok('trang công khai chỉ đọc published', /status=eq\.published/.test(read('aboutme/js/cosmic/data.js')));

const css = read('assets/bakhi/bk-cosmic.css');
ok('CSS khoá canvas toàn màn hình', /\.bkc-canvas/.test(css) && /position: fixed/.test(css));
ok('CSS có panel/hole/dock/fallback', /\.bkc-panel/.test(css) && /\.bkc-hole-ui/.test(css) && /\.bkc-dock/.test(css) && /\.bkc-fallback/.test(css));
ok('CSS tôn trọng reduced motion + máy yếu', /prefers-reduced-motion/.test(css) && /data-bk-perf="low"/.test(css));
ok('[hidden] luôn thắng display', /\.bkc \[hidden\]\s*\{\s*display: none !important/.test(css));

console.log(failed ? '\n=== ' + failed + ' FAILURE(S) ===' : '\n=== ALL CHECKS PASSED ===');
process.exitCode = failed ? 1 : 0;
