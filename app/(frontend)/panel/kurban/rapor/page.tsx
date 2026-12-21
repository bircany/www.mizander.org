import { ManagementShell } from "@/components/admin/management-shell";
import { DownloadMenu } from "@/components/kv/download-menu";
import { PanelPageHeader } from "@/components/admin/panel-ui";
import { requireAdminUser } from "@/lib/admin/data";
import { PANEL_ROUTE_ACCESS } from "@/lib/auth/panel-access";
import { listDonors } from "@/lib/kv/db";

export const dynamic = "force-dynamic";

export default async function KvReportPage() {
  const user = await requireAdminUser(PANEL_ROUTE_ACCESS.kvReport);
  const donors = await listDonors();
  const fmt = (iso: string | null) => (iso ? new Date(iso).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "short" }) : "—");
  return (
    <ManagementShell currentPath="/panel/kurban/rapor" name={user.name || user.email} role={user.role}>
      <div className="space-y-6">
        <PanelPageHeader
          action={<DownloadMenu />}
          description={`Tüm bağışçılar, video gönderim ve izlenme durumu. Şu an ${donors.length} kayıt var.`}
          eyebrow="Kurban Video"
          title="Rapor"
        />
        <div className="overflow-x-auto rounded-2xl border border-[var(--admin-border)] bg-white">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-xs uppercase text-[var(--admin-muted)]"><tr><th className="p-3">Kod</th><th className="p-3">Grup</th><th className="p-3">Ad Soyad</th><th className="p-3">Telefon</th><th className="p-3">Kurban</th><th className="p-3">Gönderim</th><th className="p-3">İzlendi</th><th className="p-3">Kayıt</th></tr></thead>
            <tbody>
              {donors.map((d) => (
                <tr className="border-t border-[var(--admin-border)]" key={d.id}>
                  <td className="p-3 font-mono font-semibold">{d.code}</td>
                  <td className="p-3 font-mono text-xs">{d.group_code ?? "—"}</td>
                  <td className="p-3">{d.full_name}</td>
                  <td className="p-3">{d.phone}</td>
                  <td className="p-3">{d.quantity} × {d.animal_type}</td>
                  <td className="p-3">{d.send_count > 0 ? <span className="text-green-700">{fmt(d.last_sent_at)}</span> : d.marked_sent ? "İşaretli" : <span className="text-amber-700">Bekliyor</span>}</td>
                  <td className="p-3">{d.viewed ? "Evet" : "Hayır"}</td>
                  <td className="p-3 text-xs">{fmt(d.created_at)}</td>
                </tr>
              ))}
              {!donors.length ? <tr><td className="p-8 text-center text-[var(--admin-muted)]" colSpan={8}>Henüz bağışçı kaydı yok. Bağışçılar sayfasından ekleyince burada görünür.</td></tr> : null}
            </tbody>
          </table>
        </div>
      </div>
    </ManagementShell>
  );
}
