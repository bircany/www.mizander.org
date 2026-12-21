import Link from "next/link";

import { ManagementShell } from "@/components/admin/management-shell";
import { DeleteXButton } from "@/components/kv/delete-x-button";
import { PanelPageHeader } from "@/components/admin/panel-ui";
import { requireAdminUser } from "@/lib/admin/data";
import { PANEL_ROUTE_ACCESS } from "@/lib/auth/panel-access";
import { deleteContactMessage } from "@/lib/kv/actions";
import { getPayloadClient } from "@/lib/payload";
import { isMailConfigured, listInbox, readMail, type MailDetail, type MailSummary } from "@/lib/mail/inbox";

export const dynamic = "force-dynamic";

const senderName = (from: string) => from.replace(/<.*>/, "").replace(/"/g, "").trim() || from || "Bilinmeyen";
const initials = (from: string) => senderName(from).split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toLocaleUpperCase("tr")).join("") || "?";
const shortDate = (iso: string) => {
  const d = new Date(iso);
  const today = new Date().toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" }) === d.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" });
  return today ? d.toLocaleTimeString("tr-TR", { timeZone: "Europe/Istanbul", hour: "2-digit", minute: "2-digit" }) : d.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul", day: "2-digit", month: "short" });
};
const fmt = (iso: string) => new Date(iso).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "short" });

export default async function MailInboxPage({ searchParams }: { searchParams: Promise<{ uid?: string }> }) {
  const user = await requireAdminUser(PANEL_ROUTE_ACCESS.contactMessages);
  const { uid } = await searchParams;
  let mails: MailSummary[] = [];
  let total = 0;
  let open: MailDetail | null = null;
  let error = "";
  type SiteForm = { id: number | string; type?: string; name?: string; subject?: string; program?: string; status?: string; createdAt: string };
  let forms: SiteForm[] = [];
  try {
    const payload = await getPayloadClient();
    const result = await payload.find({ collection: "contact-messages" as never, overrideAccess: true, sort: "-createdAt", limit: 20, depth: 0 } as never);
    forms = result.docs as unknown as SiteForm[];
  } catch {}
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
        <section className="overflow-hidden rounded-2xl border border-[var(--admin-border)] bg-white">
          <div className="flex items-center justify-between border-b border-[var(--admin-border)] px-4 py-3">
            <div>
              <p className="text-sm font-semibold">Site formlarından gelenler</p>
              <p className="text-xs text-[var(--admin-muted)]">İletişim ve talebe başvuru formları · {forms.filter((f) => f.status === "unread").length} okunmamış</p>
            </div>
          </div>
          <ul className="max-h-72 divide-y divide-[var(--admin-border)] overflow-y-auto">
            {forms.map((form) => (
              <li key={form.id}>
                <Link className="flex items-center gap-3 p-3 hover:bg-gray-50" href={`/panel/mesajlar/${form.id}`}>
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[var(--admin-primary-strong)] text-xs font-semibold text-white">{form.type === "student" ? "TB" : "İL"}</span>
                  <span className="min-w-0 flex-1">
                    <span className={`block truncate text-sm ${form.status === "unread" ? "font-bold" : ""}`}>{form.status === "unread" ? "● " : ""}{form.name}</span>
                    <span className="block truncate text-sm text-[var(--admin-muted)]">{form.type === "student" ? `Talebe başvurusu · ${form.program ?? ""}` : form.subject}</span>
                  </span>
                  <span className="shrink-0 text-[11px] text-[var(--admin-muted)]">{shortDate(form.createdAt)}</span>
                  {user.role === "admin" ? <DeleteXButton action={deleteContactMessage.bind(null, String(form.id))} confirmText={`${form.name} mesajı silinsin mi?`} label="Mesajı sil" /> : null}
                </Link>
              </li>
            ))}
            {!forms.length ? <li className="p-6 text-center text-sm text-[var(--admin-muted)]">Henüz form mesajı yok.</li> : null}
          </ul>
        </section>
        {!configured ? (
          <p className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">Posta bağlantısı henüz yapılandırılmadı. Sunucu ayarlarına MAIL_IMAP_USER ve MAIL_IMAP_PASSWORD eklenmeli.</p>
        ) : error ? (
          <p className="rounded-2xl border border-red-300 bg-red-50 p-4 text-sm text-red-800">{error}</p>
        ) : (
          <div className="grid gap-4 lg:grid-cols-[minmax(0,400px)_1fr]">
            <div className={`overflow-hidden rounded-2xl border border-[var(--admin-border)] bg-white ${open ? "hidden lg:block" : ""}`}>
              <div className="flex items-center justify-between border-b border-[var(--admin-border)] px-4 py-3">
                <div>
                  <p className="text-sm font-semibold">Gelen kutusu</p>
                  <p className="text-xs text-[var(--admin-muted)]">{total} posta · {mails.filter((m) => !m.seen).length} okunmamış</p>
                </div>
                <Link className="rounded-lg border border-[var(--admin-border)] px-3 py-1.5 text-xs font-medium" href="/panel/mesajlar">Yenile</Link>
              </div>
              <ul className="max-h-[72vh] divide-y divide-[var(--admin-border)] overflow-y-auto">
                {mails.map((m) => {
                  const unread = !m.seen && open?.uid !== m.uid;
                  const label = initials(m.from);
                  return (
                    <li key={m.uid}>
                      <Link className={`flex gap-3 p-3 hover:bg-gray-50 ${open?.uid === m.uid ? "bg-[var(--admin-surface-soft)]" : ""}`} href={`/panel/mesajlar?uid=${m.uid}`}>
                        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[var(--admin-primary-strong)] text-sm font-semibold text-white">{label}</span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center justify-between gap-2">
                            <span className={`truncate text-sm ${unread ? "font-bold" : ""}`}>{senderName(m.from)}</span>
                            <span className="shrink-0 text-[11px] text-[var(--admin-muted)]">{shortDate(m.date)}</span>
                          </span>
                          <span className={`block truncate text-sm ${unread ? "font-semibold" : "text-[var(--admin-muted)]"}`}>{unread ? "● " : ""}{m.subject}</span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
                {!mails.length ? <li className="p-8 text-center text-sm text-[var(--admin-muted)]">Posta kutusu boş.</li> : null}
              </ul>
            </div>
            <article className={`min-h-64 rounded-2xl border border-[var(--admin-border)] bg-white ${open ? "" : "hidden lg:block"}`}>
              {open ? (
                <>
                  <div className="border-b border-[var(--admin-border)] p-5">
                    <Link className="mb-3 inline-block text-sm font-medium text-[var(--admin-primary-strong)] lg:hidden" href="/panel/mesajlar">← Gelen kutusu</Link>
                    <h2 className="text-xl font-semibold">{open.subject}</h2>
                    <div className="mt-4 flex items-center gap-3">
                      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[var(--admin-primary-strong)] font-semibold text-white">{initials(open.from)}</span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{senderName(open.from)}</p>
                        <p className="truncate text-xs text-[var(--admin-muted)]">{open.from} → {open.to}</p>
                      </div>
                      <span className="ml-auto shrink-0 text-xs text-[var(--admin-muted)]">{fmt(open.date)}</span>
                    </div>
                  </div>
                  <div className="p-5">
                    <pre className="whitespace-pre-wrap break-words font-sans text-sm leading-6">{open.text || "(içerik yok)"}</pre>
                    {open.from ? <a className="mt-6 inline-block rounded-xl bg-[var(--admin-primary-strong)] px-5 py-2.5 text-sm font-semibold text-white" href={`mailto:${open.from.match(/<(.+)>/)?.[1] ?? open.from}?subject=${encodeURIComponent(`Re: ${open.subject}`)}`}>Yanıtla</a> : null}
                  </div>
                </>
              ) : (
                <p className="p-8 text-center text-sm text-[var(--admin-muted)]">Soldan bir posta seçin.</p>
              )}
            </article>
          </div>
        )}
      </div>
    </ManagementShell>
  );
}
