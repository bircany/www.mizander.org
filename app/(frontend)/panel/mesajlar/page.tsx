import Link from "next/link";

import { ManagementShell } from "@/components/admin/management-shell";
import { PanelPageHeader } from "@/components/admin/panel-ui";
import { requireAdminUser } from "@/lib/admin/data";
import { PANEL_ROUTE_ACCESS } from "@/lib/auth/panel-access";
import { isMailConfigured, listInbox, readMail, type MailDetail, type MailSummary } from "@/lib/mail/inbox";

export const dynamic = "force-dynamic";

const fmt = (iso: string) => new Date(iso).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "short" });

export default async function MailInboxPage({ searchParams }: { searchParams: Promise<{ uid?: string }> }) {
  const user = await requireAdminUser(PANEL_ROUTE_ACCESS.contactMessages);
  const { uid } = await searchParams;
  let mails: MailSummary[] = [];
  let total = 0;
  let open: MailDetail | null = null;
  let error = "";
  const configured = isMailConfigured();
  if (configured) {
    try {
      const selected = Number(uid) > 0 ? Number(uid) : 0;
      if (selected) open = await readMail(selected);
      ({ mails, total } = await listInbox());
    } catch {
      error = "Posta sunucusuna bağlanılamadı. Birkaç dakika sonra tekrar deneyin.";
    }
  }
  return (
    <ManagementShell currentPath="/panel/mesajlar" name={user.name || user.email} role={user.role}>
      <div className="space-y-6">
        <PanelPageHeader description="info@mizander.org adresine gelen postalar. Okunmamışlar kalın görünür." eyebrow="Posta" title="Posta Kutusu" />
        {!configured ? (
          <p className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">Posta bağlantısı henüz yapılandırılmadı. Sunucu ayarlarına MAIL_IMAP_USER ve MAIL_IMAP_PASSWORD eklenmeli.</p>
        ) : error ? (
          <p className="rounded-2xl border border-red-300 bg-red-50 p-4 text-sm text-red-800">{error}</p>
        ) : (
          <div className="grid gap-4 lg:grid-cols-[minmax(0,380px)_1fr]">
            <div className="overflow-hidden rounded-2xl border border-[var(--admin-border)] bg-white">
              <p className="border-b border-[var(--admin-border)] p-3 text-xs text-[var(--admin-muted)]">Toplam {total} posta, son {mails.length} gösteriliyor</p>
              <ul className="max-h-[70vh] divide-y divide-[var(--admin-border)] overflow-y-auto">
                {mails.map((m) => (
                  <li key={m.uid}>
                    <Link className={`block p-3 hover:bg-gray-50 ${open?.uid === m.uid ? "bg-[var(--admin-surface-soft)]" : ""}`} href={`/panel/mesajlar?uid=${m.uid}`}>
                      <p className={`truncate text-sm ${m.seen && open?.uid !== m.uid ? "" : "font-bold"}`}>{m.from || "Bilinmeyen"}</p>
                      <p className={`truncate text-sm ${m.seen && open?.uid !== m.uid ? "text-[var(--admin-muted)]" : "font-semibold"}`}>{m.subject}</p>
                      <p className="text-xs text-[var(--admin-muted)]">{fmt(m.date)}</p>
                    </Link>
                  </li>
                ))}
                {!mails.length ? <li className="p-6 text-center text-sm text-[var(--admin-muted)]">Posta kutusu boş.</li> : null}
              </ul>
            </div>
            <article className="min-h-64 rounded-2xl border border-[var(--admin-border)] bg-white p-5">
              {open ? (
                <>
                  <h2 className="text-xl font-semibold">{open.subject}</h2>
                  <p className="mt-2 text-sm"><strong>Kimden:</strong> {open.from}</p>
                  <p className="text-sm"><strong>Kime:</strong> {open.to}</p>
                  <p className="text-sm text-[var(--admin-muted)]">{fmt(open.date)}</p>
                  <pre className="mt-4 whitespace-pre-wrap break-words font-sans text-sm leading-6">{open.text || "(içerik yok)"}</pre>
                  {open.from ? <a className="mt-4 inline-block rounded-xl border border-[var(--admin-border)] px-4 py-2 text-sm font-semibold" href={`mailto:${open.from.match(/<(.+)>/)?.[1] ?? open.from}?subject=${encodeURIComponent(`Re: ${open.subject}`)}`}>Yanıtla</a> : null}
                </>
              ) : (
                <p className="text-sm text-[var(--admin-muted)]">Soldan bir posta seçin.</p>
              )}
            </article>
          </div>
        )}
      </div>
    </ManagementShell>
  );
}
