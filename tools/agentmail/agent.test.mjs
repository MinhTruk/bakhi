/**
 * Tự kiểm tra offline cho tools/agentmail/agent.mjs — không gọi mạng, không cần khoá thật.
 *   node --test tools/agentmail/agent.test.mjs
 *
 * Trọng tâm: webhook chỉ chấp nhận payload có chữ ký svix hợp lệ, và chỉ trả lời
 * đúng thư `message.received` qua hộp thư đã nhận thư.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Webhook } from 'svix';
import { verifyWebhook, replyToIncoming } from './agent.mjs';

/* Fixture dùng secret dạng base64 thuần; svix chấp nhận cả dạng có tiền tố. */
const SECRET = Buffer.from('bakhi-agentmail-selfcheck-key-32bytes').toString('base64');
const EVENT_ID = 'evt_selfcheck';
const PAYLOAD = JSON.stringify({
  event_type: 'message.received',
  event_id: EVENT_ID,
  message: {
    inbox_id: 'inbox_selfcheck',
    message_id: 'msg_selfcheck',
    subject: 'Hỏi về Bá Khí',
    timestamp: '2026-11-28T00:00:00Z',
  },
});

function headersFor(payload, ts) {
  const svixId = 'msg_selfcheck_signature';
  return {
    'svix-id': svixId,
    'svix-timestamp': String(ts),
    'svix-signature': new Webhook(SECRET).sign(svixId, new Date(ts * 1000), payload),
  };
}

test('webhook: chữ ký hợp lệ được chấp nhận', () => {
  const ts = Math.floor(Date.now() / 1000);
  const event = verifyWebhook(Buffer.from(PAYLOAD), headersFor(PAYLOAD, ts), SECRET);
  assert.equal(event.event_type, 'message.received');
  assert.equal(event.event_id, EVENT_ID);
});

test('webhook: nội dung bị sửa thì bị từ chối', () => {
  const ts = Math.floor(Date.now() / 1000);
  const tampered = PAYLOAD.replace('inbox_selfcheck', 'inbox_khac');
  assert.throws(() => verifyWebhook(Buffer.from(tampered), headersFor(PAYLOAD, ts), SECRET));
});

test('webhook: thiếu khoá bí mật thì báo lỗi rõ ràng', () => {
  assert.throws(() => verifyWebhook(Buffer.from(PAYLOAD), {}, ''), /AGENTMAIL_WEBHOOK_SECRET/);
});

test('reply: trả lời đúng hộp thư và thư đã nhận', async () => {
  const calls = [];
  const client = {
    inboxes: {
      messages: {
        reply: async (...args) => {
          calls.push(args);
          return { messageId: 're_selfcheck' };
        },
      },
    },
  };
  const sent = await replyToIncoming(client, JSON.parse(PAYLOAD));
  assert.deepEqual(calls[0].slice(0, 2), ['inbox_selfcheck', 'msg_selfcheck']);
  assert.match(calls[0][2].text, /đã nhận thư/);
  assert.equal(sent.messageId, 're_selfcheck');
});

test('reply: bỏ qua sự kiện không phải thư đến', async () => {
  const client = { inboxes: { messages: { reply: async () => assert.fail('không được trả lời') } } };
  assert.equal(await replyToIncoming(client, { event_type: 'message.sent' }), null);
});