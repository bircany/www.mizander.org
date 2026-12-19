/* eslint-disable @next/next/no-html-link-for-pages -- Excel dosya indirme bağlantısı */
import { Download } from "lucide-react";

import { ManagementShell } from "@/components/admin/management-shell";
import { PanelMetric, PanelPageHeader } from "@/components/admin/panel-ui";
import { requireAdminUser } from "@/lib/admin/data";
import { PANEL_ROUTE_ACCESS } from "@/lib/auth/panel-access";
import { dashboardCounts, listDonors } from "@/lib/kv/db";

export const dynamic = "force-dynamic";

export default async function KvReportPage() {
  const user = await requireAdminUser(PANEL_ROUTE_ACCESS.kvReport);
  const [counts, donors] = await Promise.all([dashboardCounts(), listDonors()]);
  const waiting = donors.filter((d) => !d.marked_sent && d.send_count === 0).length;
  return (
    <ManagementShell currentPath="/panel/kurban/rapor" name={user.name || user.email} role={user.role}>
      <div className="space-y-6">
        <PanelPageHeader
          action={<a className="inline-flex items-center gap-2 rounded-xl bg-[var(--admin-primary-strong)] px-5 py-3 font-semibold text-white" href="/api/kv/export"><Download className="size-5" />Excel indir</a>}
          description="Tüm bağışçılar, hangisine video gittiği ve izlenip izlenmediği tek Excel dosyasında."
          eyebrow="Kurban Video"
          title="Excel / Rapor"
        />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <PanelMetric detail="Kayıtlı bağışçı" label="Bağışçı" value={String(counts.donors)} />
          <PanelMetric detail="Sisteme yüklenen" label="Video" value={String(counts.videos)} />
          <PanelMetric detail="WhatsApp ile giden" label="Gönderilen" value={String(counts.sent)} />
          <PanelMetric detail="Henüz video gönderilmemiş" label="Bekleyen bağışçı" tone="warning" value={String(waiting)} />
        </div>
      </div>
    </ManagementShell>
  );
}
