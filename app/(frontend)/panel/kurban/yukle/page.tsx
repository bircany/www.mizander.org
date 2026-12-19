import { ManagementShell } from "@/components/admin/management-shell";
import { PanelPageHeader } from "@/components/admin/panel-ui";
import { UploadForm } from "@/components/kv/upload-form";
import { requireAdminUser } from "@/lib/admin/data";
import { PANEL_ROUTE_ACCESS } from "@/lib/auth/panel-access";
import { dashboardCounts } from "@/lib/kv/db";

export const dynamic = "force-dynamic";

export default async function KvUploadPage() {
  const user = await requireAdminUser(PANEL_ROUTE_ACCESS.kvUpload);
  const counts = await dashboardCounts();
  return (
    <ManagementShell currentPath="/panel/kurban/yukle" name={user.name || user.email} role={user.role}>
      <div className="mx-auto max-w-xl space-y-6">
        <PanelPageHeader eyebrow="Saha" title="Video Yükle" description="Butona basın, telefonunuzdan videoları seçin. Gerisini sistem yapar." />
        <UploadForm todayCount={counts.today} />
      </div>
    </ManagementShell>
  );
}
