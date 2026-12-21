import Link from "next/link";

import { PaymentDetailButton } from "@/components/admin/payment-detail-button";
import { EftReviewActions } from "@/components/admin/eft-review-actions";
import { ManagementShell } from "@/components/admin/management-shell";
import { PanelCard, PanelPageHeader, StatusBadge } from "@/components/admin/panel-ui";
import { requireAdminUser } from "@/lib/admin/data";
import { getUnifiedDonationPanelData } from "@/lib/admin/unified-panel-data";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

const filters = [
  { key: "", label: "Hepsi" },
  { key: "paid", label: "Ödendi" },
  { key: "pending_review", label: "Bekleyen" },
  { key: "failed", label: "Başarısız" },
] as const;

export default async function PaymentsPage({ searchParams }: { searchParams: Promise<{ durum?: string; q?: string }> }) {
  const user = await requireAdminUser(["admin"]);
  const { durum = "", q = "" } = await searchParams;
  const data = await getUnifiedDonationPanelData();
  const needle = q.trim().toLocaleLowerCase("tr");
  const rows = data.donations
    .filter((d) => !durum || d.status === durum)
    .filter((d) => !needle || `${d.donorName} ${d.receipt} ${d.phone} ${d.campaign}`.toLocaleLowerCase("tr").includes(needle))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 200);

  return (
    <ManagementShell currentPath="/panel/odemeler" name={user.name || user.email} role={user.role}>
      <div className="space-y-6">
        <PanelPageHeader eyebrow="Para" title="Ödemeler" description="Siteden yapılan bağışlar burada görünür. Kartla ödeyenler otomatik onaylanır; bankadan havale yapanları siz onaylarsınız." />

        {data.efts.length ? (
          <PanelCard className="space-y-3 border-amber-300 p-5">
            <h3 className="text-lg font-semibold">Onayınızı bekleyen havaleler ({data.efts.length})</h3>
            <p className="text-sm text-[var(--admin-muted)]">Bağışçı bankadan havale yaptı ve dekontunu yükledi. Parayı banka hesabınızda gördüyseniz <strong>Onayla</strong>, görmediyseniz <strong>Reddet</strong>.</p>
            <ul className="divide-y divide-[var(--admin-border)]">
              {data.efts.map((e) => (
                <li className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm" key={e.id}>
                  <div><p className="font-medium">{e.donorName}</p><p className="text-xs text-[var(--admin-muted)]">Referans: {e.reference} · {e.proofAvailable ? "dekont yüklendi" : "dekont yok"}</p></div>
                  <div className="flex items-center gap-3"><span className="font-semibold">{formatCurrency(e.amount, e.currency)}</span><EftReviewActions proofAvailable={e.proofAvailable} sessionId={e.id} /></div>
                </li>
              ))}
            </ul>
          </PanelCard>
        ) : null}

        <div className="flex flex-wrap items-center gap-2">
          {filters.map((f) => (
            <Link className={`rounded-full border px-4 py-2 text-sm font-medium ${durum === f.key ? "border-[var(--admin-primary-strong)] bg-[var(--admin-primary-strong)] text-white" : "border-[var(--admin-border)] bg-white"}`} href={`/panel/odemeler?durum=${f.key}${q ? `&q=${encodeURIComponent(q)}` : ""}`} key={f.key}>{f.label}</Link>
          ))}
          <form className="ml-auto flex gap-2" method="get">
            <input name="durum" type="hidden" value={durum} />
            <input className="rounded-xl border border-[var(--admin-border)] bg-white px-4 py-2" defaultValue={q} name="q" placeholder="İsim, makbuz, telefon…" />
            <button className="rounded-xl bg-[var(--admin-primary-strong)] px-4 font-semibold text-white" type="submit">Ara</button>
          </form>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-[var(--admin-border)] bg-white">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-xs uppercase text-[var(--admin-muted)]"><tr><th className="p-3">Bağışçı</th><th className="p-3">Bağış</th><th className="p-3">Tutar</th><th className="p-3">Durum</th><th className="p-3">Makbuz</th><th className="p-3">Tarih</th></tr></thead>
            <tbody>
              {rows.map((d) => (
                <tr className="border-t border-[var(--admin-border)]" key={d.id}>
                  <td className="p-3"><PaymentDetailButton donation={d} /><p className="text-xs text-[var(--admin-muted)]">{d.phone}</p></td>
                  <td className="p-3">{d.campaign}</td>
                  <td className="p-3 font-semibold">{formatCurrency(d.amount, d.currency)}</td>
                  <td className="p-3"><StatusBadge status={d.status} /></td>
                  <td className="p-3 font-mono text-xs">{d.receipt}</td>
                  <td className="p-3 text-xs">{d.createdAt ? new Date(d.createdAt).toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" }) : ""}</td>
                </tr>
              ))}
              {!rows.length ? <tr><td className="p-8 text-center text-[var(--admin-muted)]" colSpan={6}>Kayıt yok.</td></tr> : null}
            </tbody>
          </table>
        </div>
      </div>
    </ManagementShell>
  );
}
