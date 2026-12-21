/* eslint-disable @next/next/no-html-link-for-pages -- Excel dosya indirme bağlantısı */
import { Download } from "lucide-react";

import { ManagementShell } from "@/components/admin/management-shell";
import { PanelPageHeader } from "@/components/admin/panel-ui";
import { requireAdminUser } from "@/lib/admin/data";
import { PANEL_ROUTE_ACCESS } from "@/lib/auth/panel-access";
import { listDonors } from "@/lib/kv/db";

export const dynamic = "force-dynamic";

export default async function KvReportPage() {
  const user = await requireAdminUser(PANEL_ROUTE_ACCESS.kvReport);
  const donors = await listDonors();
  const link = "inline-flex items-center gap-1.5 rounded-lg border border-[var(--admin-border)] bg-white px-3 py-1.5 text-sm font-semibold text-[var(--admin-primary-strong)] hover:bg-[var(--admin-surface-soft)]";
  return (
    <ManagementShell currentPath="/panel/kurban/rapor" name={user.name || user.email} role={user.role}>
      <div className="space-y-6">
        <PanelPageHeader
          action={
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-[var(--admin-muted)]">İndir:</span>
              <a className={link} href="/api/kv/export?format=xlsx"><Download className="size-4" />XLSX</a>
              <a className={link} href="/api/kv/export?format=csv"><Download className="size-4" />CSV</a>
              <a className={link} href="/api/kv/export?format=pdf"><Download className="size-4" />PDF</a>
            </div>
          }
          description={`Tüm bağışçılar, video gönderim ve izlenme durumu. Şu an ${donors.length} kayıt var.`}
          eyebrow="Kurban Video"
          title="Rapor"
        />
      </div>
    </ManagementShell>
  );
}
