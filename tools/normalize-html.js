#!/usr/bin/env node
/* =========================================================================
   tools/normalize-html.js
   Đưa các thẻ bị nằm SAU </html> về đúng chỗ trong tài liệu.

   Hiện trạng: 136 tệp HTML có <link>/<script> của lớp nâng cấp nằm sau
   </html> (do các công cụ chèn cũ nối vào cuối tệp). Trình duyệt vẫn "đọc"
   được nhưng tài liệu không hợp lệ, thứ tự nạp không rõ ràng, và
   tools/inject-rebirth.js lại bám vào dòng cuối đó.

   Việc làm:
   - <link> → ngay trước </head>
   - <script> → ngay trước </body>
   - Giữ nguyên thứ tự trong từng nhóm, giữ nguyên bình luận đi kèm.
   - Tệp có nội dung lạ sau </html> (ví dụ một khối <script> nội tuyến) thì
     KHÔNG sửa: báo ra để người đọc xử lý, tránh làm lệch hash nội dung.

   Mọi dòng được di chuyển đều chứa `assets/bakhi/` hoặc là bình luận đánh
   dấu của công cụ chèn, nên tools/content-integrity.js vẫn cho hash như cũ
   (nó bỏ các dòng đó trước khi băm).

   Chạy: node tools/normalize-html.js [--check]
   ========================================================================= */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SKIP_DIRS = new Set(['.git', 'node_modules', '.next', 'dist', 'build', 'target']);
const CHECK = process.argv.includes('--check');

function walk(dir, out) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (entry.isDirectory()) {
            if (SKIP_DIRS.has(entry.name)) continue;
            walk(path.join(dir, entry.name), out);
        } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.html')) {
            out.push(path.join(dir, entry.name));
        }
    }
    return out;
}

/** Phân loại tail thành nhóm link / script. Trả null nếu gặp nội dung lạ. */
function splitTail(tail) {
    const links = [];
    const scripts = [];
    let pending = [];
    for (const raw of tail.split('\n')) {
        const line = raw.trim();
        if (!line) continue;
        if (/^<!--/.test(line) || /^-->/.test(line)) { pending.push(line); continue; }
        if (/^<link\b/i.test(line)) {
            links.push(pending.concat([line]).join(''));
            pending = [];
            continue;
        }
        if (/^<script\b/i.test(line)) {
            scripts.push(pending.concat([line]).join(''));
            pending = [];
            continue;
        }
        return null;
    }
    if (pending.length) return null;
    return { links, scripts };
}

/** Thêm các dòng ngay TRƯỚC thẻ đóng, giữ nguyên mọi byte khác của tệp. */
function insertBeforeClosing(html, closeTag, addLines) {
    const i = html.toLowerCase().lastIndexOf(closeTag);
    if (i < 0) return html;
    const before = html.slice(0, i);
    const lineStart = before.lastIndexOf('\n') + 1;
    const indentOfLine = /^[ \t]*/.exec(before.slice(lineStart))[0];
    /* Thẻ đóng dùng chung dòng với nội dung (thead minified): chèn ngay trước
       nó trên cùng dòng để không tách dòng nội dung nào. */
    if (before.slice(lineStart).trim() !== '') {
        return before + addLines.map((l) => l.trim()).join('') + html.slice(i);
    }
    const head = before.slice(0, lineStart);
    const block = addLines.map((l) => indentOfLine + l).join('\n') + '\n';
    return head + block + before.slice(lineStart) + html.slice(i);
}

function normalize(html) {
    /* Dùng lần xuất hiện CUỐI CÙNG: vài trang có chuỗi '</html>' trong mã
       JavaScript (ví dụ Studio xuất tài liệu thành HTML). */
    const at = html.toLowerCase().lastIndexOf('</html>');
    if (at < 0) return html;
    const cut = at + '</html>'.length;
    const headPart = html.slice(0, cut);
    const tail = html.slice(cut);
    if (!tail.trim()) return html;

    const parts = splitTail(tail);
    if (!parts) return html;

    let out = headPart;
    if (parts.links.length) out = insertBeforeClosing(out, '</head>', parts.links);
    if (parts.scripts.length) out = insertBeforeClosing(out, '</body>', parts.scripts);
    return out.replace(/\s+$/, '') + '\n';
}

const files = walk(ROOT, []).sort();
let changed = 0;
const unusual = [];
for (const file of files) {
    const html = fs.readFileSync(file, 'utf8');
    if (!/<html[\s>]/i.test(html)) continue;
    const next = normalize(html);
    if (next === html) {
        const at = html.toLowerCase().lastIndexOf('</html>');
        if (at >= 0 && /\S/.test(html.slice(at + '</html>'.length))) unusual.push(path.relative(ROOT, file));
        continue;
    }
    changed++;
    if (!CHECK) fs.writeFileSync(file, next, 'utf8');
}

console.log(`[normalize-html] ${files.length} tệp HTML · ${changed} ${CHECK ? 'cần sửa' : 'đã sửa'}`);
if (unusual.length) {
    console.log(`[normalize-html] ${unusual.length} tệp có nội dung lạ sau </html> (bỏ qua): ${unusual.join(', ')}`);
}
if (CHECK && changed) process.exitCode = 1;
