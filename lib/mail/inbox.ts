import "server-only";

import { ImapFlow } from "imapflow";
import { simpleParser } from "mailparser";

export type MailSummary = { uid: number; from: string; subject: string; date: string; seen: boolean };
export type MailDetail = MailSummary & { to: string; text: string };

export function isMailConfigured() {
  return Boolean(process.env.MAIL_IMAP_USER?.trim() && process.env.MAIL_IMAP_PASSWORD);
}

async function withClient<T>(work: (client: ImapFlow) => Promise<T>) {
  const client = new ImapFlow({
    host: process.env.MAIL_IMAP_HOST?.trim() || "mail.softartstudios.com",
    port: Number(process.env.MAIL_IMAP_PORT || 993),
    secure: true,
    auth: { user: process.env.MAIL_IMAP_USER!.trim(), pass: process.env.MAIL_IMAP_PASSWORD! },
    logger: false,
    socketTimeout: 20_000,
  });
  client.on("error", () => undefined);
  await client.connect();
  try {
    return await work(client);
  } finally {
    await client.logout().catch(() => undefined);
  }
}

function addressText(value: { name?: string; address?: string } | undefined) {
  if (!value) return "";
  return value.name ? `${value.name} <${value.address ?? ""}>` : (value.address ?? "");
}

export async function listInbox(limit = 40): Promise<{ mails: MailSummary[]; total: number }> {
  return withClient(async (client) => {
    const lock = await client.getMailboxLock("INBOX");
    try {
      const total = client.mailbox && typeof client.mailbox === "object" ? client.mailbox.exists : 0;
      if (!total) return { mails: [], total: 0 };
      const from = Math.max(1, total - limit + 1);
      const mails: MailSummary[] = [];
      for await (const message of client.fetch(`${from}:*`, { uid: true, envelope: true, flags: true })) {
        mails.push({
          uid: message.uid,
          from: addressText(message.envelope?.from?.[0]),
          subject: message.envelope?.subject || "(konu yok)",
          date: new Date(message.envelope?.date ?? Date.now()).toISOString(),
          seen: message.flags?.has("\\Seen") ?? false,
        });
      }
      return { mails: mails.sort((a, b) => b.uid - a.uid), total };
    } finally {
      lock.release();
    }
  });
}

export async function readMail(uid: number): Promise<MailDetail | null> {
  return withClient(async (client) => {
    const lock = await client.getMailboxLock("INBOX");
    try {
      const message = await client.fetchOne(String(uid), { uid: true, source: true, flags: true }, { uid: true });
      if (!message || !message.source) return null;
      const parsed = await simpleParser(message.source);
      await client.messageFlagsAdd(String(uid), ["\\Seen"], { uid: true });
      const text = parsed.text?.trim() || (typeof parsed.html === "string" ? parsed.html.replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/gi, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() : "");
      return {
        uid,
        from: addressText(parsed.from?.value[0]),
        to: parsed.to ? (Array.isArray(parsed.to) ? parsed.to : [parsed.to]).map((t) => t.text).join(", ") : "",
        subject: parsed.subject || "(konu yok)",
        date: (parsed.date ?? new Date()).toISOString(),
        seen: true,
        text: text.slice(0, 20000),
      };
    } finally {
      lock.release();
    }
  });
}
