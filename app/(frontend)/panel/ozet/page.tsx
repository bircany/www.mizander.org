import Link from "next/link";

import { ManagementShell } from "@/components/admin/management-shell";
import { PanelCard, PanelMetric, PanelPageHeader, StatusBadge } from "@/components/admin/panel-ui";
import { requireAdminUser } from "@/lib/admin/data";
import { getUnifiedDonationPanelData } from "@/lib/admin/unified-panel-data";
import { dashboardCounts, listDonors } from "@/lib/kv/db";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function SummaryPage() {
  const user = await requireAdminUser(["admin"]);
  const [data, counts, donors] = await Promise.all([getUnifiedDonationPanelData(), dashboardCounts(), listDonors()]);

  const paid = data.donations.filter((d) => d.status === "paid" && d.currency === "TRY");
  const total = paid.reduce((sum, d) => sum + d.amount, 0);
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime();
  const month = paid.filter((d) => new Date(d.createdAt).getTime() >= monthStart).reduce((sum, d) => sum + d.amount, 0);
  const waitingVideo = donors.filter((d) => !d.marked_sent && d.send_count === 0).length;
  const recent = [...data.donations].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 8);

  return (
    <ManagementShell currentPath="/panel/ozet" name={user.name || user.email} role={user.role}>
      <div className="space-y-8">
        <PanelPageHeader eyebrow="Genel bakış" title="Özet" description="Bağışlar ve kurban videolarında şu an durum nedir, tek bakışta." />

        <section className="space-y-3">
          <h3 className="text-lg font-semibold">Bağışlar (para)</h3>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <PanelMetric detail="Onaylanmış tüm bağışlar" label="Toplam" value={formatCurrency(total)} />
            <PanelMetric detail="Bu ay gelen" label="Bu ay" value={formatCurrency(month)} />
            <PanelMetric detail="Onaylanmış bağış sayısı" label="Bağış adedi" value={String(paid.length)} />
            <PanelMetric detail="Havale yapıldı, sizin onayınızı bekliyor" label="Onay bekleyen havale" tone={data.efts.length ? "warning" : "default"} value={String(data.efts.length)} />
          </div>
          {data.efts.length ? <Link className="inline-block rounded-xl bg-amber-100 px-4 py-2 text-sm font-semibold text-amber-900" href="/panel/odemeler">Bekleyen havaleleri onayla →</Link> : null}
        </section>

        <section className="space-y-3">
          <h3 className="text-lg font-semibold">Kurban videoları</h3>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <PanelMetric detail="Kayıtlı kurban sahibi" label="Bağışçı" value={String(counts.donors)} />
            <PanelMetric detail="Sisteme yüklenmiş toplam" label="Video" value={String(counts.videos)} />
            <PanelMetric detail="WhatsApp ile iletilen" label="Gönderilen" value={String(counts.sent)} />
            <PanelMetric detail="Henüz videosu gitmemiş kişi" label="Bekleyen bağışçı" tone={waitingVideo ? "warning" : "default"} value={String(waitingVideo)} />
          </div>
        </section>

        <PanelCard className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-lg font-semibold">Son bağışlar</h3>
            <Link className="text-sm font-medium text-[var(--admin-primary-strong)]" href="/panel/odemeler">Hepsi →</Link>
          </div>
          {recent.length ? (
            <ul className="divide-y divide-[var(--admin-border)]">
              {recent.map((d) => (
                <li className="flex items-center justify-between gap-3 py-3 text-sm" key={d.id}>
                  <div><p className="font-medium">{d.donorName}</p><p className="text-xs text-[var(--admin-muted)]">{d.campaign}</p></div>
                  <div className="flex items-center gap-3"><span className="font-semibold">{formatCurrency(d.amount, d.currency)}</span><StatusBadge status={d.status} /></div>
                </li>
              ))}
            </ul>
          ) : <p className="py-6 text-center text-sm text-[var(--admin-muted)]">Henüz bağış yok.</p>}
        </PanelCard>
      </div>
    </ManagementShell>
  );
}
