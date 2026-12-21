import Link from "next/link";

import { ManagementShell } from "@/components/admin/management-shell";
import { DailyBars, Donut } from "@/components/admin/summary-charts";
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
  const days = Array.from({ length: 14 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (13 - i));
    const key = date.toLocaleDateString("sv-SE", { timeZone: "Europe/Istanbul" });
    const value = paid.filter((d) => d.createdAt && new Date(d.createdAt).toLocaleDateString("sv-SE", { timeZone: "Europe/Istanbul" }) === key).reduce((sum, d) => sum + d.amount, 0);
    return { label: date.toLocaleDateString("tr-TR", { day: "2-digit", month: "2-digit", timeZone: "Europe/Istanbul" }), value };
  });
  const byStatus = (status: string) => data.donations.filter((d) => d.status === status).length;
  const viewedCount = donors.filter((d) => d.viewed).length;
  const sentDonors = donors.filter((d) => d.send_count > 0 || d.marked_sent).length;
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

        <section className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
          <PanelCard className="p-5"><h3 className="mb-2 text-lg font-semibold">Son 14 gün: ödenen bağış (TL)</h3><DailyBars points={days} /></PanelCard>
          <PanelCard className="p-5"><h3 className="mb-3 text-lg font-semibold">Ödeme durumları</h3><Donut center={String(data.donations.length)} slices={[{ label: "Ödendi", value: byStatus("paid"), color: "#2f6b4f" }, { label: "Onay bekliyor", value: byStatus("pending_review") + byStatus("pending"), color: "#d97706" }, { label: "Başarısız", value: byStatus("failed"), color: "#dc2626" }]} /></PanelCard>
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
          <h3 className="mb-3 text-lg font-semibold">Video teslim durumu (bağışçı)</h3>
          <Donut center={String(donors.length)} slices={[{ label: "İzledi", value: viewedCount, color: "#2f6b4f" }, { label: "Gönderildi, izlenmedi", value: Math.max(0, sentDonors - viewedCount), color: "#2563eb" }, { label: "Bekliyor", value: waitingVideo, color: "#d97706" }]} />
        </PanelCard>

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
