'use strict';
/**
 * Bá Khí — QA cho Chat (jsdom, không cần Supabase thật).
 *
 * Kiểm tra:
 *   1. Giao diện: danh sách phòng, bộ đếm chưa đọc, mở phòng, tin nhắn,
 *      cảm xúc, gửi văn bản, Profile Card, xoá tin của mình.
 *   2. Luồng nhắn riêng và tạo nhóm gọi đúng hành động chat-api.
 *   3. Bảo mật: client không ghi trực tiếp bảng chat_*, không dùng innerHTML,
 *      không có service-role key.
 *   4. Migration: RLS bật, không policy ghi, giới hạn nhóm 10, Storage chỉ ảnh.
 *   5. Shell có lối vào Chat; trang /chat/ nạp đúng tệp.
 *
 * Cài công cụ (ngoài repo):
 *   npm install jsdom typescript@5.6.3 --prefix /tmp/bktest --no-save
 *   NODE_PATH=/tmp/bktest/node_modules node tools/qa/chat-smoke.js
 */
const { JSDOM, VirtualConsole } = require('jsdom');
const fs = require('fs');
const path = require('path');
const ts = require('typescript');
const ROOT = path.resolve(__dirname, '..', '..');
const SITE = 'https://minhtruk.github.io/bakhi/';

let failures = 0;
function ok(name, cond, extra) {
  if (cond) console.log('  PASS ' + name);
  else { failures++; console.log('  FAIL ' + name + (extra ? ' :: ' + extra : '')); }
}
function wait(ms) { return new Promise((resolve) => setTimeout(resolve, ms)); }
async function until(fn, timeout = 5000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const v = fn();
    if (v) return v;
    await wait(25);
  }
  return null;
}

const ME = {
  student_id: '11111111-1111-4111-8111-111111111111',
  display_name: 'Nguyễn Minh Anh', nickname: 'Minh Anh',
  avatar_url: '', frame: 'leaf', badge_count: 12, bio: 'Học sinh 11A1',
  banner_url: '', links: [], roles: [{ key: 'secretary', label: 'Bí thư' }]
};
const OTHER = {
  student_id: '22222222-2222-4222-8222-222222222222',
  display_name: 'Trần Bảo Long', nickname: 'Bảo Long',
  avatar_url: '', frame: 'sakura', badge_count: 30, bio: 'Thích Vật lí',
  banner_url: 'https://demo.supabase.co/storage/v1/object/public/profile-media/banner/long.png',
  links: [{ label: 'Facebook', url: 'https://facebook.com/baolong' }],
  roles: [{ key: 'class_leader', label: 'Lớp trưởng' }],
  /* 7.6.0 — danh hiệu độc lập badge/khung, hiển thị trước tên. */
  title: { id: 'scholar', name: 'Học Giả', short: 'HỌC GIẢ', color: '#93c5fd', icon: 'fa-book-open' }
};
const THIRD = {
  student_id: '33333333-3333-4333-8333-333333333333',
  display_name: 'Lê Thu Hà', nickname: '',
  avatar_url: '', frame: 'none', badge_count: 3, bio: ''
};

const GLOBAL = {
  id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', kind: 'global', title: 'Phòng chung',
  dm_key: null, created_by: null, last_message_at: new Date().toISOString(),
  member_count: 2, members: [ME, OTHER], unread: 0,
  last_message: { id: 'm1', student_id: OTHER.student_id, body: 'Chào cả trường', image_path: null, created_at: new Date().toISOString(), deleted: false, sender_name: 'Bảo Long' }
};
const DM = {
  id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', kind: 'dm', title: '',
  dm_key: [ME.student_id, OTHER.student_id].sort().join(':'), created_by: ME.student_id,
  last_message_at: new Date().toISOString(), member_count: 2, members: [ME, OTHER], unread: 2,
  last_message: { id: 'm2', student_id: OTHER.student_id, body: 'Cậu làm bài chưa?', image_path: null, created_at: new Date().toISOString(), deleted: false, sender_name: 'Bảo Long' }
};
const GROUP = {
  id: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc', kind: 'group', title: 'Nhóm Vật lí',
  dm_key: null, created_by: ME.student_id, last_message_at: new Date().toISOString(),
  member_count: 3, members: [ME, OTHER, THIRD], unread: 0,
  last_message: null
};

function messagesPayload() {
  const now = Date.now();
  return {
    ok: true,
    room: { id: GLOBAL.id, kind: 'global', title: 'Phòng chung', created_by: null },
    members: [
      { student_id: ME.student_id, role: 'member', last_read_at: new Date(now).toISOString() },
      { student_id: OTHER.student_id, role: 'member', last_read_at: new Date(now).toISOString() }
    ],
    messages: [
      {
        id: 'm1', room_id: GLOBAL.id, student_id: OTHER.student_id,
        body: 'Chào cả trường', image_path: null, reply_to: null,
        created_at: new Date(now - 60000).toISOString(), deleted: false, sender: OTHER
      },
      {
        id: 'm2', room_id: GLOBAL.id, student_id: ME.student_id,
        body: 'Chào Long!', image_path: null, reply_to: null,
        created_at: new Date(now - 30000).toISOString(), deleted: false, sender: ME
      },
      {
        id: 'm3', room_id: GLOBAL.id, student_id: OTHER.student_id,
        body: '', image_path: OTHER.student_id + '/abc.png', reply_to: null,
        created_at: new Date(now - 2000).toISOString(), deleted: false, sender: OTHER
      }
    ],
    reactions: [
      { message_id: 'm1', student_id: ME.student_id, emoji: '👍', created_at: new Date(now).toISOString() },
      { message_id: 'm1', student_id: OTHER.student_id, emoji: '👍', created_at: new Date(now).toISOString() }
    ]
  };
}

function makeHarness() {
  const vc = new VirtualConsole();
  const errors = [];
  vc.on('jsdomError', (e) => errors.push(e && (e.stack || e.message)));
  const dom = new JSDOM('<!DOCTYPE html><html lang="vi" class="dark"><body><main><div id="bkChat"></div></main></body></html>', {
    url: SITE + 'chat/', runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole: vc
  });
  const w = dom.window;
  let vvResize = null;
  w.visualViewport = {
    height: 700, offsetTop: 0,
    addEventListener(type, fn) { if (type === 'resize') vvResize = fn; },
    removeEventListener() { }
  };
  w.matchMedia = w.matchMedia || ((q) => ({ matches: false, media: q, addEventListener() { }, removeEventListener() { } }));
  const calls = [];
  const unreadPushes = [];
  let uploadCount = 0;
  const prefState = new Map();
  const prefFor = (roomId) => prefState.get(roomId) || {
    pinned: false, pinned_at: null, archived: false, archived_at: null
  };

  const rtHandlers = {};
  let statusCb = null;
  let deferRead = false;
  const pendingRead = [];
  const liveMessages = {};
  const readThrough = {};
  function liveUnread(roomId) {
    const mark = readThrough[roomId] || '';
    if (!mark) return (liveMessages[roomId] || []).length;
    return (liveMessages[roomId] || []).filter((m) => {
      const a = Date.parse(m.created_at);
      const b = Date.parse(mark);
      if (a !== b) return a > b;
      return String(m.created_at) > String(mark);
    }).length;
  }
  const channel = {
    on(evt, filter, cb) {
      if (filter && filter.table) {
        const k = filter.table + ':' + filter.event;
        (rtHandlers[k] = rtHandlers[k] || []).push(cb);
      }
      return this;
    },
    subscribe(cb) { statusCb = cb; return this; },
    unsubscribe() { }
  };
  const fakeClient = {
    channel() { return channel; },
    storage: {
      from() {
        return {
          upload(path) { uploadCount++; return Promise.resolve({ data: { path }, error: null }); }
        };
      }
    }
  };

  w.BKCloud = {
    configured: () => true,
    identity: () => ME,
    chatClient: () => Promise.resolve(fakeClient),
    setChatUnread(n) { unreadPushes.push(Number(n) || 0); },
    storagePublicUrl: (bucket, p) => 'https://demo.supabase.co/storage/v1/object/public/' + bucket + '/' + p,
    chatApi(body) {
      calls.push({ action: body.action, body });
      const now = Date.now();
      switch (body.action) {
        case 'bootstrap': {
          const rooms = [GLOBAL, DM, GROUP].map((r) => r.id === GLOBAL.id
            ? Object.assign({}, r, { unread: liveUnread(r.id) })
            : r);
          const total = rooms.filter((r) => !r.archived).reduce((s, r) => s + (Number(r.unread) || 0), 0);
          return Promise.resolve({
            ok: true, me: ME, rooms,
            totalUnread: total, maxGroup: 10
          });
        }
        case 'messages.list': {
          const payload = messagesPayload();
          if (body.room_id === DM.id) {
            payload.room = { id: DM.id, kind: 'dm', title: '', created_by: ME.student_id };
            payload.messages = [{
              id: 'dm1', room_id: DM.id, student_id: OTHER.student_id,
              body: 'Cậu làm bài chưa?', image_path: null, reply_to: null,
              created_at: new Date().toISOString(), deleted: false, sender: OTHER
            }];
          } else if (body.room_id === GROUP.id) {
            payload.room = { id: GROUP.id, kind: 'group', title: GROUP.title, created_by: ME.student_id };
            payload.messages = [];
          }
          return Promise.resolve(payload);
        }
        case 'messages.send':
          return Promise.resolve({
            ok: true,
            message: {
              id: 'm-new', room_id: body.room_id, student_id: ME.student_id,
              body: body.content, image_path: body.image_path || null, reply_to: null,
              created_at: new Date(now).toISOString(), deleted: false, sender: ME
            }
          });
        case 'read.mark': {
          if (body.room_id) readThrough[body.room_id] = body.through;
          const result = { ok: true, last_read_at: body.through };
          if (deferRead) return new Promise((resolve) => pendingRead.push(() => resolve(result)));
          return Promise.resolve(result);
        }
        case 'conversation.pin': {
          const pref = Object.assign({}, prefFor(body.room_id), {
            pinned: body.value === true,
            pinned_at: body.value === true ? new Date(now).toISOString() : null
          });
          prefState.set(body.room_id, pref);
          return Promise.resolve({ ok: true, pref });
        }
        case 'conversation.archive': {
          const pref = Object.assign({}, prefFor(body.room_id), {
            archived: body.value === true,
            archived_at: body.value === true ? new Date(now).toISOString() : null
          });
          prefState.set(body.room_id, pref);
          return Promise.resolve({ ok: true, pref });
        }
        case 'presence.ping':
          return Promise.resolve({
            ok: true,
            online: [OTHER, THIRD].map((p, i) => ({
              student_id: p.student_id, online: true, last_seen_at: new Date(now - i * 1000).toISOString()
            }))
          });
        case 'reactions.toggle':
          return Promise.resolve({
            ok: true,
            reactions: [{ message_id: body.message_id, student_id: ME.student_id, emoji: body.emoji, created_at: new Date(now).toISOString() }]
          });
        case 'messages.delete':
          return Promise.resolve({ ok: true });
        case 'students.search':
          return Promise.resolve({ ok: true, students: [OTHER, THIRD] });
        case 'dm.open':
          return Promise.resolve({ ok: true, room_id: DM.id });
        case 'group.create':
          return Promise.resolve({ ok: true, room_id: GROUP.id });
        case 'profiles.cards':
          return Promise.resolve({
            ok: true,
            profiles: [OTHER, THIRD].filter((p) => body.ids.indexOf(p.student_id) !== -1)
          });
        default:
          return Promise.resolve({ ok: false, error: { message: 'unknown' } });
      }
    }
  };

  w.BK = {
    ui: { toast() { }, confirm: () => Promise.resolve(true) },
    badges: { ownedFrames: () => ['none', 'leaf', 'sakura'] }
  };
  const profileSaves = [];
  let profileState = {
    nickname: 'Minh Anh', bio: 'Học sinh 11A1', avatar: '', banner: '',
    frame: 'leaf', links: []
  };
  w.BKProfile = {
    frameById: (id) => ({ id: id || 'none', name: id === 'sakura' ? 'Hoa sakura' : 'Mặc định', glyph: id === 'none' ? '' : '🌸', ring: '#f9a8d4' }),
    get: () => Object.assign({}, profileState),
    save: (patch) => {
      profileSaves.push(patch);
      profileState = Object.assign({}, profileState, patch);
      return Object.assign({}, profileState);
    },
    safeUrl: (u) => String(u || '').trim()
  };

  w.eval(fs.readFileSync(path.join(ROOT, 'assets/bakhi/bk-chat.js'), 'utf8'));
  return {
    w, calls, errors, uploadCount: () => uploadCount, unreadPushes, profileSaves,
    resizeViewport: (height) => { w.visualViewport.height = height; if (vvResize) vvResize(); },
    emitMessage(row) {
      (liveMessages[row.room_id] = liveMessages[row.room_id] || []).push(row);
      (rtHandlers['chat_messages:INSERT'] || []).forEach((fn) => fn({ new: row }));
    },
    fireStatus(status) { if (statusCb) statusCb(status); },
    setDeferRead(value) { deferRead = !!value; },
    pendingRead,
    resolveNextRead() { const fn = pendingRead.shift(); if (fn) fn(); }
  };
}

async function main() {
  const H = makeHarness();
  const w = H.w;
  const doc = w.document;
  const root = doc.getElementById('bkChat');
  const list = w.BKChat.mount(root);

  console.log('\n[1] Dựng giao diện & tải phòng');
  ok('dựng được khung chat', !!root.querySelector('.bkchat-shell'));
  ok('có danh sách phòng', !!doc.getElementById('bkChatRooms'));
  const vhBefore = parseInt(doc.documentElement.style.getPropertyValue('--bkchat-vh'), 10);
  ok('chat đặt chiều cao theo visualViewport', Number.isFinite(vhBefore), String(vhBefore));
  H.resizeViewport(420);
  await wait(40);
  const vhAfter = parseInt(doc.documentElement.style.getPropertyValue('--bkchat-vh'), 10);
  ok('bàn phím mở làm khung chat co lại', Number.isFinite(vhAfter) && vhAfter < vhBefore, vhBefore + ' → ' + vhAfter);
  ok('có ô soạn tin', !!doc.getElementById('bkChatInput'));
  const rooms = await until(() => doc.querySelectorAll('#bkChatRooms [data-room]').length === 3 ? doc.querySelectorAll('#bkChatRooms [data-room]') : null);
  ok('tải đủ 3 phòng (chung, riêng, nhóm)', !!rooms, String(doc.querySelectorAll('#bkChatRooms [data-room]').length));
  const dmRow = doc.querySelector('#bkChatRooms [data-room="' + DM.id + '"]');
  ok('phòng nhắn riêng hiện tên đối phương', !!dmRow && /Bảo Long/.test(dmRow.textContent), dmRow && dmRow.textContent);
  ok('phòng có tin chưa đọc hiện chấm báo, không hiện số',
    !!dmRow && !!dmRow.querySelector('.bkchat-unread-dot') && !dmRow.querySelector('.bkchat-unread'),
    dmRow && dmRow.textContent);
  ok('tiêu đề trang không còn số tin chưa đọc', w.document.title === 'Chat — Bá Khí', w.document.title);

  console.log('\n[2] Mở phòng chung & hiển thị tin nhắn');
  const globalRow = doc.querySelector('#bkChatRooms [data-room="' + GLOBAL.id + '"]');
  globalRow.click();
  await wait(30);
  ok('mở đoạn chat không tự bật bàn phím', doc.activeElement !== doc.getElementById('bkChatInput'));
  const msgNodes = await until(() => doc.querySelectorAll('#bkChatMessages .bkchat-msg').length === 3 ? doc.querySelectorAll('#bkChatMessages .bkchat-msg') : null);
  ok('tải 3 tin nhắn', !!msgNodes, String(doc.querySelectorAll('#bkChatMessages .bkchat-msg').length));
  const own = doc.querySelector('#bkChatMessages .bkchat-msg.is-own');
  ok('tin của mình căn phải', !!own && /Chào Long/.test(own.textContent));

  /* 7.6.0 — Danh hiệu (Title) độc lập, đứng TRƯỚC tên trong chat. */
  console.log('\n[2b] Danh hiệu (Title) trong chat — 7.6.0');
  const titleInMsg = doc.querySelector('#bkChatMessages .bkchat-msg-name .bkchat-title');
  ok('danh hiệu đứng trước tên trong bong bóng tin nhắn',
    !!titleInMsg && /HỌC GIẢ/.test(titleInMsg.textContent));
  const dmName = doc.querySelector('#bkChatRooms [data-room="' + DM.id + '"] .bkchat-room-name');
  ok('danh hiệu đứng trước tên trong danh sách đoạn chat',
    !!dmName && !!dmName.querySelector('.bkchat-title') &&
    dmName.textContent.indexOf('HỌC GIẢ') === 0, dmName && dmName.textContent);
  const image = doc.querySelector('#bkChatMessages .bkchat-image-link img');
  ok('ảnh dùng URL Storage công khai', !!image && image.src.indexOf('/storage/v1/object/public/chat-images/') !== -1, image && image.src);
  const chips = doc.querySelectorAll('#bkChatMessages .bkchat-reaction');
  ok('hiện cảm xúc kèm số người', chips.length === 1 && /2/.test(chips[0].textContent), chips.length && chips[0].textContent);
  ok('cảm xúc của mình được đánh dấu', !!doc.querySelector('#bkChatMessages .bkchat-reaction.is-mine'));
  await wait(1050);
  ok('gọi read.mark khi mở phòng', H.calls.some((c) => c.action === 'read.mark'));
  const readCall = H.calls.filter((c) => c.action === 'read.mark').pop();
  ok('read.mark gửi mốc tin cuối đã tải', !!readCall && /^\d{4}-\d{2}-\d{2}T/.test(readCall.body.through || ''),
    readCall && readCall.body.through);
  const readRows = doc.querySelectorAll('#bkChatMessages .bkchat-read-row');
  ok('chỉ tin của mình mới có dấu đã đọc', readRows.length === 1, String(readRows.length));
  const ownRead = own.querySelector('.bkchat-read-row');
  ok('tin của mình hiện hai gạch khi người khác đã đọc',
    !!ownRead && ownRead.classList.contains('is-read') && !!ownRead.querySelector('.fa-check-double'));
  ok('dấu đã đọc chỉ có biểu tượng, không nhãn chữ',
    !!ownRead && ownRead.textContent.trim() === '', ownRead && ownRead.textContent);
  const otherMsg = Array.from(msgNodes).find((n) => !n.classList.contains('is-own'));
  ok('tin của người khác không có dấu đã đọc',
    !!otherMsg && !otherMsg.querySelector('.bkchat-read-row'));
  const markReadBtn = doc.querySelector('.bkchat-head .bkchat-icon-btn[aria-label="Đánh dấu đã đọc"]');
  ok('có nút đánh dấu đã đọc ở đầu hội thoại', !!markReadBtn);
  ok('nút đánh dấu đã đọc chỉ có icon hai dấu tick, không chữ',
    !!markReadBtn && markReadBtn.textContent.trim() === '' && !!markReadBtn.querySelector('.fa-check-double'),
    markReadBtn && markReadBtn.textContent);
  const readBeforeManual = H.calls.filter((c) => c.action === 'read.mark').length;
  if (markReadBtn) {
    markReadBtn.click();
    const manualRead = await until(() => H.calls.filter((c) => c.action === 'read.mark').length > readBeforeManual);
    ok('bấm nút gọi read.mark ngay lập tức', !!manualRead);
    await wait(80);
    ok('bấm nút xong nút chuyển trạng thái đã đọc', markReadBtn.classList.contains('is-read-done'));
    ok('đọc xong không còn chấm báo ở phòng đang mở',
      !doc.querySelector('#bkChatRooms [data-room="' + GLOBAL.id + '"] .bkchat-unread-dot'));
    ok('đọc xong tiêu đề vẫn không có số', w.document.title === 'Chat — Bá Khí', w.document.title);
  }
  ok('chat gửi nhịp hoạt động', H.calls.some((c) => c.action === 'presence.ping'));
  const liveDot = await until(() => dmRow && dmRow.querySelector('.bkchat-presence'));
  ok('avatar phòng nhắn riêng có chấm đang hoạt động', !!liveDot);
  const sideToggle = doc.querySelector('.bkchat-back');
  sideToggle.click();
  ok('icon sidebar thu gọn được danh sách', doc.querySelector('.bkchat-shell').classList.contains('is-side-collapsed'));
  sideToggle.click();
  ok('icon sidebar mở lại được danh sách', !doc.querySelector('.bkchat-shell').classList.contains('is-side-collapsed'));

  console.log('\n[3] Gửi tin nhắn văn bản (không ảnh/emoji soạn tin)');
  const input = doc.getElementById('bkChatInput');
  input.value = 'Tin mới từ kiểm thử 😀';
  doc.getElementById('bkChatComposer').dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true }));
  const sent = await until(() => H.calls.filter((c) => c.action === 'messages.send').pop());
  ok('gửi qua chat-api với nội dung đúng', !!sent && sent.body.content === 'Tin mới từ kiểm thử 😀');
  const appended = await until(() => /Tin mới từ kiểm thử 😀/.test(doc.getElementById('bkChatMessages').textContent));
  ok('tin vừa gửi xuất hiện trong khung', !!appended);
  ok('ô soạn tin được xoá sau khi gửi', input.value === '');

  ok('đã bỏ nút gửi ảnh khỏi ô soạn tin', !doc.getElementById('bkChatAttach') && !doc.getElementById('bkChatFile'));
  ok('đã bỏ bảng emoji soạn tin', !doc.getElementById('bkChatEmoji') && !doc.getElementById('bkChatEmojiTray'));
  const composerRow = doc.querySelector('.bkchat-composer-row');
  ok('thanh soạn tin chỉ có ô chữ và nút gửi, không icon emoji',
    !!composerRow && composerRow.children.length === 2 && !composerRow.querySelector('.fa-face-smile'));
  const reactAction = doc.querySelector('#bkChatMessages .bkchat-react-btn');
  ok('nút thả cảm xúc là icon gọn, không nhãn chữ',
    !!reactAction && !!reactAction.querySelector('.fa-face-smile') && reactAction.textContent.trim() === '',
    reactAction && reactAction.textContent);

  console.log('\n[4] Thả cảm xúc & xoá tin của mình');
  const reactionChip = doc.querySelector('#bkChatMessages .bkchat-reaction');
  const chipEmoji = reactionChip && reactionChip.getAttribute('data-emoji');
  ok('chip cảm xúc hiện biểu tượng và số người, không lặp nhãn chữ',
    !!reactionChip && !!reactionChip.querySelector('.bkchat-reaction-emoji') &&
    reactionChip.querySelector('.bkchat-reaction-count').textContent === '2',
    reactionChip && reactionChip.textContent);
  ok('chip cảm xúc có nhãn trợ năng kèm tên người thả',
    !!reactionChip && /người:/.test(reactionChip.getAttribute('aria-label') || ''),
    reactionChip && reactionChip.getAttribute('aria-label'));
  if (reactionChip) {
    const chipBefore = H.calls.filter((c) => c.action === 'reactions.toggle').length;
    reactionChip.click();
    const chipToggle = await until(() => H.calls.filter((c) => c.action === 'reactions.toggle').length > chipBefore
      ? H.calls.filter((c) => c.action === 'reactions.toggle').pop() : null);
    ok('bấm chip cảm xúc thả/bỏ ngay, không mở hộp thoại', !!chipToggle && chipToggle.body.emoji === chipEmoji);
  }

  const pickerTrigger = doc.querySelector('#bkChatMessages .bkchat-msg.is-own .bkchat-react-btn');
  if (pickerTrigger) {
    pickerTrigger.click();
    const picker = await until(() => doc.getElementById('bkChatReactPicker'));
    const choices = picker ? picker.querySelectorAll('.bkchat-react-choice') : [];
    ok('nút cảm xúc mở bảng 12 biểu tượng', !!picker && choices.length === 12, String(choices.length));
    if (choices.length) {
      const choiceEmoji = choices[0].textContent;
      const before = H.calls.filter((c) => c.action === 'reactions.toggle').length;
      choices[0].click();
      const toggled = await until(() => H.calls.filter((c) => c.action === 'reactions.toggle').length > before
        ? H.calls.filter((c) => c.action === 'reactions.toggle').pop() : null);
      ok('chọn biểu tượng trong bảng gọi reactions.toggle', !!toggled && toggled.body.emoji === choiceEmoji,
        toggled && toggled.body.emoji);
    }
  }

  const delBtn = doc.querySelector('#bkChatMessages .bkchat-msg.is-own [data-delete]');
  ok('tin của mình có nút xoá', !!delBtn);
  if (delBtn) {
    delBtn.click();
    await wait(60);
    const deleted = await until(() => H.calls.filter((c) => c.action === 'messages.delete').pop());
    ok('xoá mềm qua chat-api', !!deleted);
    const shown = await until(() => /Tin nhắn đã được xoá/.test(doc.getElementById('bkChatMessages').textContent));
    ok('giao diện hiện trạng thái đã xoá', !!shown);
  }

  console.log('\n[5] Profile Card');
  const nameBtn = doc.querySelector('#bkChatMessages [data-profile="' + OTHER.student_id + '"]');
  ok('có nút mở hồ sơ người gửi', !!nameBtn);
  if (nameBtn) {
    nameBtn.click();
    const card = await until(() => doc.getElementById('bkChatCard').hidden === false ? doc.getElementById('bkChatCard') : null);
    ok('mở Profile Card', !!card && /Bảo Long/.test(card.textContent), card && card.textContent.slice(0, 60));
    ok('hiện ảnh bìa trong Profile Card', !!card && !!card.querySelector('.bkchat-card-banner img'));
    ok('hiện danh vị lớp (Lớp trưởng)',
      !!card && /Lớp trưởng/.test(card.querySelector('.bkchat-card-roles').textContent));
    ok('hiện liên kết trong Profile Card',
      !!card && !!card.querySelector('.bkchat-card-link') && /Facebook/.test(card.querySelector('.bkchat-card-link').textContent));
    ok('hiện số thành tích', !!card && /30 thành tích/.test(card.textContent));
    ok('có nút nhắn riêng', !!card && !!card.querySelector('[data-dm]'));
    card.querySelector('[data-close-card]').click();
    ok('đóng được Profile Card', doc.getElementById('bkChatCard').hidden === true);
  }

  console.log('\n[5b] Hồ sơ của bạn & sửa biệt danh');
  const meRow = doc.getElementById('bkChatMe');
  ok('có hàng hồ sơ của chính mình', !!meRow && meRow.hidden === false && /Minh Anh/.test(meRow.textContent));
  if (meRow) {
    meRow.click();
    const selfCard = await until(() => {
      const c = doc.getElementById('bkChatCard');
      return c && c.hidden === false && /Bí thư/.test(c.textContent) ? c : null;
    });
    ok('mở hồ sơ của chính mình kèm danh vị (Bí thư)', !!selfCard);
    const nickBtn = selfCard && selfCard.querySelector('.bkchat-card-edit');
    ok('có nút sửa biệt danh trên hồ sơ của mình', !!nickBtn);
    if (nickBtn) {
      nickBtn.click();
      const nickDialog = await until(() => doc.getElementById('bkChatDialog'));
      ok('mở hộp thoại sửa biệt danh', !!nickDialog && /biệt danh/i.test(nickDialog.textContent));
      const nickInput = nickDialog && nickDialog.querySelector('input');
      if (nickInput) {
        nickInput.value = 'Minh Anh Mới';
        const saveBtn = Array.from(nickDialog.querySelectorAll('button'))
          .find((b) => /Lưu biệt danh/.test(b.textContent));
        if (saveBtn) saveBtn.click();
        await wait(40);
        const saved = H.profileSaves.pop();
        ok('lưu biệt danh qua BKProfile', !!saved && saved.nickname === 'Minh Anh Mới', JSON.stringify(saved));
        ok('hàng hồ sơ đổi tên ngay', /Minh Anh Mới/.test(doc.getElementById('bkChatMe').textContent),
          doc.getElementById('bkChatMe').textContent);
      }
      const doneCard = doc.getElementById('bkChatCard');
      if (doneCard && doneCard.hidden === false) doneCard.querySelector('[data-close-card]').click();
    }
  }

  console.log('\n[5c] Ghim, lưu trữ và bộ lọc hội thoại');
  const liveDmRow = doc.querySelector('#bkChatRooms [data-room="' + DM.id + '"]');
  liveDmRow.click();
  const activeRow = await until(() => doc.querySelector('#bkChatRooms [data-room="' + DM.id + '"].is-active'));
  ok('mở được hội thoại nhắn riêng', !!activeRow);
  await wait(700);
  ok('đọc xong đẩy số chưa đọc 0 sang lớp Cloud', H.unreadPushes[H.unreadPushes.length - 1] === 0,
    JSON.stringify(H.unreadPushes));
  const headLink = doc.querySelector('#bkChatHead .bkchat-head-link');
  ok('tên ở đầu cuộc nhắn riêng bấm được', !!headLink);
  if (headLink) {
    headLink.click();
    const headCard = await until(() => doc.getElementById('bkChatCard').hidden === false ? doc.getElementById('bkChatCard') : null);
    ok('bấm tên ở đầu mở hồ sơ đối phương', !!headCard && /Bảo Long/.test(headCard.textContent));
    if (headCard) headCard.querySelector('[data-close-card]').click();
  }
  const optionsBtn = await until(() => doc.querySelector('#bkChatHead [data-room-menu]'));
  ok('mở phòng có nút tuỳ chọn hội thoại', !!optionsBtn);
  if (optionsBtn) {
    optionsBtn.click();
    const menu = await until(() => doc.getElementById('bkChatConvMenu'));
    ok('nút 3 chấm mở popup nhỏ thay vì hộp thoại lớn',
      !!menu && menu.classList.contains('bkchat-menu-pop') && !doc.getElementById('bkChatDialog'));
    const menuItems = menu ? menu.querySelectorAll('.bkchat-menu-item') : [];
    ok('menu có đúng 2 nút', menuItems.length === 2, String(menuItems.length));
    ok('hai nút có nhãn Ghim và Lưu trữ',
      menuItems.length === 2 && /Ghim/.test(menuItems[0].textContent) && /Lưu trữ/.test(menuItems[1].textContent),
      menuItems.length === 2 ? menuItems[0].textContent + ' / ' + menuItems[1].textContent : '');
    ok('mỗi nút là biểu tượng có nhãn',
      menuItems.length === 2 && !!menuItems[0].querySelector('i') && !!menuItems[1].querySelector('i'));
    if (menuItems.length === 2) {
      menuItems[0].click();
      const pinCall = await until(() => H.calls.filter((c) => c.action === 'conversation.pin').pop());
      ok('ghim gọi conversation.pin', !!pinCall && pinCall.body.room_id === DM.id && pinCall.body.value === true);
      await wait(40);
      const firstRoom = doc.querySelector('#bkChatRooms [data-room]');
      ok('phòng đã ghim đứng đầu danh sách', !!firstRoom && firstRoom.getAttribute('data-room') === DM.id,
        firstRoom && firstRoom.getAttribute('data-room'));
      ok('phòng đã ghim có dấu ghim',
        !!doc.querySelector('#bkChatRooms [data-room="' + DM.id + '"] .bkchat-pin-mark'));
    }
  }

  const optionsAgain = doc.querySelector('#bkChatHead [data-room-menu]');
  if (optionsAgain) {
    optionsAgain.click();
    const menu = await until(() => doc.getElementById('bkChatConvMenu'));
    const archiveBtn = menu && Array.from(menu.querySelectorAll('.bkchat-menu-item'))
      .find((b) => /Lưu trữ/.test(b.textContent));
    ok('menu có thao tác lưu trữ', !!archiveBtn);
    if (archiveBtn) {
      archiveBtn.click();
      const archiveCall = await until(() => H.calls.filter((c) => c.action === 'conversation.archive').pop());
      ok('lưu trữ gọi conversation.archive', !!archiveCall && archiveCall.body.value === true);
      await wait(40);
      ok('hội thoại đã lưu trữ ẩn khỏi danh sách chính',
        !doc.querySelector('#bkChatRooms [data-room="' + DM.id + '"]'));
      const archiveToggle = doc.getElementById('bkChatArchiveToggle');
      ok('có bộ lọc hội thoại đã lưu trữ', !!archiveToggle);
      if (archiveToggle) {
        archiveToggle.click();
        ok('bộ lọc hiện hội thoại đã lưu trữ',
          !!doc.querySelector('#bkChatRooms [data-room="' + DM.id + '"]'));
        archiveToggle.click();
        ok('bộ lọc trở lại danh sách chính', !doc.querySelector('#bkChatRooms [data-room="' + DM.id + '"]'));
      }
    }
  }

  console.log('\n[6] Nhắn riêng & tạo nhóm');
  doc.getElementById('bkChatNewDm').click();
  ok('mở hộp thoại nhắn riêng', !!doc.getElementById('bkChatDialog'));
  const dmInput = doc.querySelector('#bkChatDialog input[type="search"]');
  dmInput.value = 'Bảo';
  dmInput.dispatchEvent(new w.Event('input', { bubbles: true }));
  const picked = await until(() => doc.querySelector('#bkChatDialog .bkchat-pick'));
  ok('tìm và hiện học sinh', !!picked && /Bảo Long/.test(picked.textContent));
  if (picked) {
    picked.click();
    const opened = await until(() => H.calls.filter((c) => c.action === 'dm.open').pop());
    ok('mở DM qua chat-api', !!opened && opened.body.student_id === OTHER.student_id);
    await until(() => !doc.getElementById('bkChatDialog'));
    ok('đóng hộp thoại sau khi chọn', !doc.getElementById('bkChatDialog'));
  }

  doc.getElementById('bkChatNewGroup').click();
  const dialog = await until(() => doc.getElementById('bkChatDialog'));
  ok('mở hộp thoại tạo nhóm', !!dialog);
  if (dialog) {
    const text = dialog.querySelector('input[type="text"]');
    text.value = 'Nhóm kiểm thử';
    const search = dialog.querySelector('input[type="search"]');
    search.value = '';
    search.dispatchEvent(new w.Event('input', { bubbles: true }));
    const picks = await until(() => dialog.querySelectorAll('.bkchat-pick').length === 2 ? dialog.querySelectorAll('.bkchat-pick') : null);
    ok('liệt kê học sinh để chọn', !!picks);
    if (picks) {
      picks[0].click();
      const create = Array.from(dialog.querySelectorAll('button')).find((b) => /Tạo nhóm/.test(b.textContent));
      create.click();
      const created = await until(() => H.calls.filter((c) => c.action === 'group.create').pop());
      ok('tạo nhóm với thành viên đã chọn', !!created && created.body.member_ids.length === 1, created && JSON.stringify(created.body));
      ok('đặt tên nhóm đúng', !!created && created.body.title === 'Nhóm kiểm thử');
    }
  }

  console.log('\n[7] Bảo mật phía client');
  const src = fs.readFileSync(path.join(ROOT, 'assets/bakhi/bk-chat.js'), 'utf8');
  const shell = fs.readFileSync(path.join(ROOT, 'assets/bakhi/bk-shell.js'), 'utf8');
  ok('không dùng innerHTML', !/\.innerHTML\s*=/.test(src));
  ok('không ghi trực tiếp bảng chat_*', !/\.from\(\s*['"]chat_/.test(src));
  ok('không chứa khoá bí mật', !/service_role|SERVICE_ROLE|eyJhbGciOi/.test(src));
  ok('không có bộ đếm thời gian tự động', !/setInterval\s*\(/.test(src));
  ok('client đã bỏ tải ảnh lên', !/storage\.from\(['"]chat-images['"]\)/.test(src) && !/image\/png/.test(src));
  ok('bỏ chấm đỏ thông báo trên avatar',
    !/bk-user-dot/.test(shell) && !/bk-user-dot/.test(fs.readFileSync(path.join(ROOT, 'assets/bakhi/bk-shell.css'), 'utf8')));
  const coreCss = fs.readFileSync(path.join(ROOT, 'assets/bakhi/bk-core.css'), 'utf8');
  ok('công tắc viền avatar áp toàn site',
    /html\.bk-frames-still/.test(coreCss) && /bk-avatar-frame-svg/.test(coreCss));
  const profileSrc = fs.readFileSync(path.join(ROOT, 'assets/bakhi/bk-profile.js'), 'utf8');
  ok('bk-profile phát lớp bk-frames-still khi tắt hiệu ứng',
    /function applyFrameMotion/.test(profileSrc) && /bk-frames-still/.test(profileSrc) &&
    /applyFrameMotion\(\)/.test(profileSrc));
  const chatCssSrc = fs.readFileSync(path.join(ROOT, 'assets/bakhi/bk-chat.css'), 'utf8');
  ok('khung avatar trong Chat cũng đứng yên khi tắt hiệu ứng',
    /html\.bk-frames-still \.bkchat-avatar-frame-svg/.test(chatCssSrc));
  ok('không có lỗi runtime jsdom', H.errors.length === 0, H.errors.slice(0, 2).join(' | '));

  console.log('\n[8] Migration: RLS, giới hạn và Storage');
  const sql = fs.readFileSync(path.join(ROOT, 'supabase/migrations/20261120000000_bakhi_chat.sql'), 'utf8');
  ok('bật RLS cho cả bốn bảng',
    ['chat_rooms', 'chat_members', 'chat_messages', 'chat_reactions'].every((t) =>
      new RegExp('alter table public\\.' + t + ' enable row level security', 'i').test(sql)));
  ok('chỉ có policy đọc, không policy ghi',
    !/create policy[^;]*on public\.chat_(rooms|members|messages|reactions)\s+for\s+(insert|update|delete)/i.test(sql));
  ok('thu hồi quyền ghi khỏi anon/authenticated',
    /revoke insert, update, delete on public\.chat_rooms, public\.chat_members, public\.chat_messages, public\.chat_reactions\s+from anon, authenticated/i.test(sql));
  ok('giới hạn nhóm tối đa 10', /v_kind = 'group' and v_count >= 10/i.test(sql));
  ok('DM đúng 2 người', /v_kind = 'dm' and v_count >= 2/i.test(sql));
  ok('mỗi cặp chỉ một phòng DM', /dm_key text unique/i.test(sql));
  ok('tin nhắn phải có nội dung hoặc ảnh',
    /char_length\(body\) > 0 or image_path is not null/i.test(sql));
  ok('bucket ảnh chỉ nhận image/*', /allowed_mime_types/.test(sql) && /image\/png/.test(sql) && /3145728/.test(sql));
  ok('ảnh phải nằm trong thư mục của chính mình', /storage\.foldername\(name\)\)\[1\] = public\.bakhi_current_student_id\(\)/i.test(sql));
  ok('đưa bảng vào realtime', /supabase_realtime/.test(sql) && /chat_messages/.test(sql));

  console.log('\n[9] Edge Function chat-api');
  const fn = fs.readFileSync(path.join(ROOT, 'supabase/functions/chat-api/index.ts'), 'utf8');
  const tsOut = ts.transpileModule(fn, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
    reportDiagnostics: true, fileName: 'chat-api.ts'
  });
  ok('chat-api hợp lệ cú pháp', (tsOut.diagnostics || []).filter((x) => x.category === 1).length === 0);
  ok('hồ sơ chat có ảnh bìa, liên kết và danh vị lớp',
    /banner_url/.test(fn) && /student_profiles/.test(fn) && /student_roles/.test(fn) &&
    /cleanLinks/.test(fn) && /role_label/.test(fn));
  ok('xác thực thiết bị đã gắn học sinh', /student_devices/.test(fn) && /callerUserId/.test(fn));
  ok('không tin student_id từ client', !/body\.student_id\s*\|\|\s*ctx\.studentId|const studentId = str\(body\.student_id/.test(fn));
  ok('có đủ thao tác chính',
    ['bootstrap', 'messages.list', 'messages.send', 'reactions.toggle', 'read.mark', 'dm.open', 'group.create', 'group.add', 'group.leave']
      .every((a) => fn.indexOf("'" + a + "'") !== -1));
  ok('giới hạn tần suất gửi tin', /chat-send:/.test(fn) && /20, 60/.test(fn));
  ok('server chặn gửi ảnh mới', /IMAGES_DISABLED/.test(fn));
  ok('bộ đếm chưa đọc bỏ qua tin của chính mình', /\.neq\('student_id', ctx\.studentId\)/.test(fn));
  ok('read.mark giữ nguyên mốc microseconds thay vì cắt về milliseconds',
    /rawThrough/.test(fn) && /through > currentRaw/.test(fn));

  console.log('\n[9b] Hệ thống Danh hiệu (7.6.0)');
  const titlesSql = fs.readFileSync(path.join(ROOT, 'supabase/migrations/20261202000000_bakhi_v760_titles.sql'), 'utf8');
  ok('migration danh hiệu có 2 bảng và RLS chỉ đọc',
    /create table if not exists public\.bakhi_titles/.test(titlesSql) &&
    /create table if not exists public\.student_titles/.test(titlesSql) &&
    /enable row level security/.test(titlesSql) &&
    !/for insert to (anon|authenticated)/.test(titlesSql));
  ok('danh hiệu có seed idempotent và realtime',
    /on conflict \(id\) do nothing/.test(titlesSql) && /supabase_realtime/.test(titlesSql));
  ok('chat-api trả title trong profile card',
    /student_titles/.test(fn) && /bakhi_titles/.test(fn) && /title: titleMeta/.test(fn));
  ok('chat nghe realtime student_titles', /table: 'student_titles'/.test(src));
  ok('chat có chip danh hiệu trước tên',
    /function titleChip/.test(src) && /\.bkchat-title/.test(chatCssSrc));
  ok('danh hiệu hiển thị ở nhiều vị trí chat', (src.match(/titleChip\(/g) || []).length >= 4);

  console.log('\n[10] Lối vào & trang Chat');
  ok('menu tài khoản có mục Chat', /'chat\/'/.test(shell) && /fa-comments/.test(shell));
  const page = fs.readFileSync(path.join(ROOT, 'chat/index.html'), 'utf8');
  ok('trang chat nạp bk-chat.js và css', /bk-chat\.js/.test(page) && /bk-chat\.css/.test(page));
  ok('trang chat không ở chế độ chỉ thông báo', !/data-bk-notify-only/.test(page));
  ok('trang chat nạp bk-cloud đầy đủ', /bk-cloud\.js/.test(page));

  console.log('\n[11] Trạng thái đọc/chưa đọc — tab ẩn, chống trùng, reconnect');
  const H2 = makeHarness();
  const w2 = H2.w;
  const doc2 = w2.document;
  let vis = 'hidden';
  let focused = false;
  Object.defineProperty(doc2, 'visibilityState', { configurable: true, get: () => vis });
  doc2.hasFocus = () => focused;
  const root2 = doc2.getElementById('bkChat');
  w2.BKChat.mount(root2);
  const messagesReady = await until(() => doc2.querySelectorAll('#bkChatMessages .bkchat-msg').length === 3);
  ok('mở phòng khi tab ẩn vẫn tải tin nhưng không đánh dấu đã đọc',
    !!messagesReady && !H2.calls.some((c) => c.action === 'read.mark'));
  await wait(500);
  ok('sau khi chờ, tab ẩn vẫn không gửi read.mark', !H2.calls.some((c) => c.action === 'read.mark'));

  const liveRow = (id, body, offsetMs) => ({
    id, room_id: GLOBAL.id, student_id: OTHER.student_id, body, image_path: null,
    reply_to: null, created_at: new Date(Date.now() - (offsetMs || 0)).toISOString(), deleted_at: null
  });
  const live1 = liveRow('live-1', 'Tin đến khi tab ẩn', 0);
  H2.emitMessage(live1);
  await wait(80);
  ok('tin mới khi tab ẩn không tự đánh dấu đã đọc', !H2.calls.some((c) => c.action === 'read.mark'));
  ok('tin mới khi tab ẩn hiện chấm báo ở phòng đang mở',
    !!doc2.querySelector('#bkChatRooms [data-room="' + GLOBAL.id + '"] .bkchat-unread-dot'));
  ok('tổng chưa đọc tăng và đẩy sang lớp Cloud', H2.unreadPushes[H2.unreadPushes.length - 1] > 0,
    JSON.stringify(H2.unreadPushes));
  ok('tin mới khi tab ẩn vẫn xuất hiện trong khung chat',
    /Tin đến khi tab ẩn/.test(doc2.getElementById('bkChatMessages').textContent));

  H2.emitMessage(live1);
  H2.emitMessage(live1);
  await wait(80);
  const dupCount = (doc2.getElementById('bkChatMessages').textContent.match(/Tin đến khi tab ẩn/g) || []).length;
  ok('realtime gửi lại cùng id không nhân đôi tin', dupCount === 1, String(dupCount));
  ok('realtime gửi lại cùng id không cộng trùng chưa đọc',
    w2.BKChat.state().totalUnread === 1, String(w2.BKChat.state().totalUnread));

  ok('có kênh realtime để đồng bộ', w2.BKChat.state().channel === true);
  const bootstrapBefore = H2.calls.filter((c) => c.action === 'bootstrap').length;
  H2.fireStatus('SUBSCRIBED');
  await wait(60);
  ok('lần SUBSCRIBED đầu không tải lại bootstrap',
    H2.calls.filter((c) => c.action === 'bootstrap').length === bootstrapBefore);
  H2.fireStatus('SUBSCRIBED');
  await until(() => H2.calls.filter((c) => c.action === 'bootstrap').length > bootstrapBefore);
  ok('realtime nối lại sẽ đồng bộ lại danh sách phòng',
    H2.calls.filter((c) => c.action === 'bootstrap').length > bootstrapBefore);

  vis = 'visible';
  focused = true;
  doc2.dispatchEvent(new w2.Event('visibilitychange'));
  const readCall2 = await until(() => H2.calls.filter((c) => c.action === 'read.mark').pop(), 2000);
  ok('quay lại tab sẽ đánh dấu đã đọc mốc tin mới nhất', !!readCall2 && readCall2.body.through === live1.created_at,
    readCall2 && readCall2.body.through);
  await wait(120);
  ok('đã đọc xong thì chấm báo biến mất',
    !doc2.querySelector('#bkChatRooms [data-room="' + GLOBAL.id + '"] .bkchat-unread-dot'));
  ok('tổng chưa đọc trở về 0 sau khi đọc', w2.BKChat.state().totalUnread === 0,
    String(w2.BKChat.state().totalUnread));

  /* Race: tin mới đến trong lúc read.mark đang chờ máy chủ trả lời thì không
     được xoá chấm báo. */
  vis = 'hidden';
  focused = false;
  const live2 = liveRow('live-2', 'Tin trong lúc gọi read.mark', 0);
  H2.emitMessage(live2);
  await wait(60);
  H2.setDeferRead(true);
  vis = 'visible';
  focused = true;
  doc2.dispatchEvent(new w2.Event('visibilitychange'));
  const pending = await until(() => H2.pendingRead.length === 1, 2000);
  ok('read.mark được gửi khi tab quay lại', !!pending);
  const live3 = liveRow('live-3', 'Tin đến sau khi read.mark bắt đầu', 0);
  // created_at phải muộn hơn live-2 để mốc so sánh rõ ràng.
  live3.created_at = new Date(Date.parse(live2.created_at) + 5).toISOString();
  H2.emitMessage(live3);
  H2.resolveNextRead();
  await wait(40);
  ok('read.mark cũ không xoá tin mới hơn đang chưa đọc',
    !!doc2.querySelector('#bkChatRooms [data-room="' + GLOBAL.id + '"] .bkchat-unread-dot'),
    'total=' + w2.BKChat.state().totalUnread);
  H2.setDeferRead(false);
  await until(() => H2.pendingRead.length === 0 && w2.BKChat.state().totalUnread === 0, 3000);
  while (H2.pendingRead.length) H2.resolveNextRead();
  await wait(120);
  ok('đọc tiếp tin mới xong thì chấm báo biến mất',
    !doc2.querySelector('#bkChatRooms [data-room="' + GLOBAL.id + '"] .bkchat-unread-dot'));
  w2.close();

  w.close();
  console.log(failures ? `\n=== ${failures} FAILURE(S) ===` : '\n=== ALL CHECKS PASSED ===');
  process.exitCode = failures ? 1 : 0;
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
