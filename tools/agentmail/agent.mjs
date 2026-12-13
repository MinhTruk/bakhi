#!/usr/bin/env node
/**
 * Bá Khí — AgentMail: hộp thư riêng cho agent của dự án.
 *
 *   node tools/agentmail/agent.mjs inbox
 *   node tools/agentmail/agent.mjs send  --to ban@example.com --subject "Chào" --text "Nội dung"
 *   node tools/agentmail/agent.mjs reply --message-id <id> --text "Đã nhận"
 *   node tools/agentmail/agent.mjs webhook
 *
 * Biến môi trường (mẫu: tools/agentmail/.env.example; giá trị đặt trong .env ở gốc repo):
 *   AGENTMAIL_API_KEY         bắt buộc
 *   AGENTMAIL_WEBHOOK_SECRET  bắt buộc cho lệnh `webhook` (chữ ký svix)
 *   AGENTMAIL_INBOX_ID        tuỳ chọn: dùng hộp thư có sẵn thay vì tạo mới
 *   AGENTMAIL_PORT            tuỳ chọn: cổng nhận webhook (mặc định 8788)
 *
 * Chạy: `npm run inbox|send|reply|webhook` trong tools/agentmail/ (đã nạp .env của repo),
 * hoặc `node --env-file-if-exists=.env tools/agentmail/agent.mjs <lệnh>` từ gốc repo.
 *
 * Không có khoá nào trong tệp này; khoá chỉ đọc từ môi trường.
 */
import { parseArgs } from 'node:util';
import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';
import { AgentMailClient } from 'agentmail';
import { Webhook } from 'svix';

/* Cố định để tạo hộp thư idempotent: chạy lại không sinh hộp thư thứ hai. */
const INBOX_CLIENT_ID = 'bakhi-agent-inbox-v1';
const DEFAULT_PORT = 8788;

export function createClient(env = process.env) {
  if (!env.AGENTMAIL_API_KEY) {
    throw new Error('Thiếu AGENTMAIL_API_KEY. Đặt trong .env (xem .env.example).');
  }
  return new AgentMailClient({ apiKey: env.AGENTMAIL_API_KEY });
}

export function createInbox(client) {
  return client.inboxes.create({ clientId: INBOX_CLIENT_ID, displayName: 'Bá Khí Agent' });
}

export async function ensureInbox(client, env = process.env) {
  if (env.AGENTMAIL_INBOX_ID) return env.AGENTMAIL_INBOX_ID;
  const inbox = await createInbox(client);
  return inbox.inboxId;
}

/** Xác thực chữ ký svix của AgentMail; trả payload đã xác thực, ném lỗi nếu sai. */
export function verifyWebhook(rawBody, headers, secret) {
  if (!secret) {
    throw new Error('Thiếu AGENTMAIL_WEBHOOK_SECRET. Đặt trong .env (xem .env.example).');
  }
  new Webhook(secret).verify(rawBody, headers); // sai chữ ký thì ném lỗi
  return JSON.parse(rawBody.toString());
}

/** Trả lời thư đến qua đúng hộp thư nhận thư; bỏ qua mọi sự kiện khác. */
export async function replyToIncoming(client, event) {
  if (event?.event_type !== 'message.received') return null;
  const message = event.message;
  if (!message?.inbox_id || !message?.message_id) return null;
  return client.inboxes.messages.reply(message.inbox_id, message.message_id, {
    text:
      `Bá Khí đã nhận thư "${message.subject || ''}" lúc ${new Date().toISOString()}.\n` +
      'Đây là thư xác nhận tự động; nội dung sẽ được xử lý trong lần chạy tiếp theo.',
  });
}

function webhookServer(secret) {
  const client = createClient();
  /* shortcut: chỉ nhớ event_id trong RAM; khởi động lại server thì có thể trả lời trùng. */
  const seen = new Set();

  const server = createServer((req, res) => {
    if (req.method !== 'POST' || (req.url || '').split('?')[0] !== '/webhooks') {
      res.writeHead(404).end();
      return;
    }
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', async () => {
      let event;
      try {
        event = verifyWebhook(Buffer.concat(chunks), req.headers, secret);
      } catch {
        res.writeHead(400).end();
        return;
      }
      res.writeHead(204).end(); // AgentMail cần 2xx trong 15 giây
      if (seen.has(event.event_id)) return; // giao ít nhất một lần
      seen.add(event.event_id);
      console.log(`[agentmail] ${event.event_type} ${event.event_id}`);
      try {
        const sent = await replyToIncoming(client, event);
        if (sent) console.log(`[agentmail] đã trả lời, message_id=${sent.messageId}`);
      } catch (err) {
        console.error('[agentmail] không trả lời được:', err.message);
      }
    });
  });
  return server;
}

function requireOption(value, flag) {
  if (!value) throw new Error(`Thiếu ${flag}.`);
  return value;
}

async function main(argv) {
  const [command, ...rest] = argv;
  const { values } = parseArgs({
    args: rest,
    options: {
      to: { type: 'string' },
      subject: { type: 'string' },
      text: { type: 'string' },
      'message-id': { type: 'string' },
      'inbox-id': { type: 'string' },
      port: { type: 'string' },
    },
  });
  const env = process.env;
  const inboxId = values['inbox-id'] || env.AGENTMAIL_INBOX_ID;

  switch (command) {
    case 'inbox': {
      const inbox = await createInbox(createClient(env));
      console.log(`inbox_id=${inbox.inboxId}\nemail=${inbox.email}`);
      console.log('Đặt AGENTMAIL_INBOX_ID=<inbox_id> trong .env để dùng lại hộp thư này.');
      return;
    }
    case 'send': {
      const client = createClient(env);
      const from = inboxId || (await ensureInbox(client, env));
      const sent = await client.inboxes.messages.send(from, {
        to: requireOption(values.to, '--to'),
        subject: values.subject || '(không tiêu đề)',
        text: values.text || '',
      });
      console.log(`message_id=${sent.messageId}\ninbox_id=${from}`);
      return;
    }
    case 'reply': {
      const client = createClient(env);
      const from = inboxId || (await ensureInbox(client, env));
      const sent = await client.inboxes.messages.reply(
        from,
        requireOption(values['message-id'], '--message-id'),
        { text: values.text || '' },
      );
      console.log(`message_id=${sent.messageId}\ninbox_id=${from}`);
      return;
    }
    case 'webhook': {
      const port = Number(values.port || env.AGENTMAIL_PORT || DEFAULT_PORT);
      webhookServer(requireOption(env.AGENTMAIL_WEBHOOK_SECRET, 'AGENTMAIL_WEBHOOK_SECRET')).listen(
        port,
        () => console.log(`[agentmail] webhook: http://localhost:${port}/webhooks`),
      );
      return;
    }
    default:
      throw new Error('Lệnh hợp lệ: inbox | send | reply | webhook');
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(`[agentmail] ${error.message}`);
    process.exitCode = 1;
  });
}