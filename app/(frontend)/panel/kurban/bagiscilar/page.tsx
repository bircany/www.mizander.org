import { ManagementShell } from "@/components/admin/management-shell";
import { PanelPageHeader } from "@/components/admin/panel-ui";
import { AddAnimalTypeButton } from "@/components/kv/animal-type-form";
import { AddDonorButton } from "@/components/kv/donor-form";
import { AddGroupButton } from "@/components/kv/group-form";
import { DeleteXButton } from "@/components/kv/delete-x-button";
import { MarkSentButton } from "@/components/kv/mark-button";
import { requireAdminUser } from "@/lib/admin/data";
import { PANEL_ROUTE_ACCESS } from "@/lib/auth/panel-access";
import { deleteDonor, deleteGroup } from "@/lib/kv/actions";
import { listDonors, listGroups } from "@/lib/kv/db";
import { listAnimalTypes } from "@/lib/kv/schema";

export const dynamic = "force-dynamic";

export default async function KvDonorsPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const user = await requireAdminUser(PANEL_ROUTE_ACCESS.kvDonors);
  const { q = "" } = await searchParams;
  const [donors, groups, animalTypes] = await Promise.all([listDonors(q), listGroups(), listAnimalTypes()]);
  return (
    <ManagementShell currentPath="/panel/kurban/bagiscilar" name={user.name || user.email} role={user.role}>
      <div className="space-y-6">
        <PanelPageHeader action={<div className="flex flex-wrap gap-2"><AddDonorButton animalTypes={animalTypes} /><AddGroupButton animalTypes={animalTypes} /><AddAnimalTypeButton animalTypes={animalTypes} /></div>} eyebrow="Kurban Video" title="Bağışçılar" description="Kurban alan herkesi bir kez kaydedin. Her kişinin kodu vardır; hisseli kurbanda grup kodu da vardır. Video bu kodlarla gönderilir." />
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Kurban grupları ({groups.length})</h2>
          <div className="overflow-x-auto rounded-2xl border border-[var(--admin-border)] bg-white">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-left text-xs uppercase text-[var(--admin-muted)]"><tr><th className="p-3">Grup kodu</th><th className="p-3">Tür</th><th className="p-3">Kişi</th><th className="p-3">Hissedarlar</th><th className="p-3">Tarih</th></tr></thead>
              <tbody>
                {groups.map((g) => (
                  <tr className="border-t border-[var(--admin-border)]" key={g.id}>
                    <td className="p-3"><span className="rounded-full bg-amber-100 px-2 py-0.5 font-mono text-xs font-semibold text-amber-900">{g.code}</span></td>
                    <td className="p-3">{g.animal_type ?? "—"}</td>
                    <td className="p-3">{g.members}/7</td>
                    <td className="p-3">{g.names || "—"}</td>
                    <td className="p-3 text-xs">{new Date(g.created_at).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" })}</td>
                    {user.role === "admin" ? <td className="p-3"><DeleteXButton action={deleteGroup.bind(null, g.id)} confirmText={`${g.code} grubu ve içindeki ${g.members} bağışçı silinsin mi?`} label="Grubu sil" /></td> : null}
                  </tr>
                ))}
                {!groups.length ? <tr><td className="p-6 text-center text-[var(--admin-muted)]" colSpan={6}>Henüz grup yok.</td></tr> : null}
              </tbody>
            </table>
          </div>
          <h2 className="pt-2 text-lg font-semibold">Bağışçılar</h2>
          <form className="flex gap-2" method="get">
            <input className="w-full rounded-xl border border-[var(--admin-border)] bg-white px-4 py-3" defaultValue={q} name="q" placeholder="Ad, telefon, kod veya grup kodu ara…" />
            <button className="rounded-xl bg-[var(--admin-primary-strong)] px-5 font-semibold text-white" type="submit">Ara</button>
          </form>
          <div className="overflow-x-auto rounded-2xl border border-[var(--admin-border)] bg-white">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-left text-xs uppercase text-[var(--admin-muted)]"><tr><th className="p-3">Kod</th><th className="p-3">Grup</th><th className="p-3">Ad Soyad</th><th className="p-3">Telefon</th><th className="p-3">TC</th><th className="p-3">Kurban</th><th className="p-3">Video</th></tr></thead>
              <tbody>
                {donors.map((d) => (
                  <tr className="border-t border-[var(--admin-border)]" key={d.id}>
                    <td className="p-3 font-mono font-semibold">{d.code}</td>
                    <td className="p-3">{d.group_code ? <span className="rounded-full bg-amber-100 px-2 py-0.5 font-mono text-xs text-amber-900">{d.group_code}</span> : <span className="text-[var(--admin-muted)]">—</span>}</td>
                    <td className="p-3">{d.full_name}</td>
                    <td className="p-3">{d.phone}</td>
                    <td className="p-3 font-mono text-xs">{d.tc_no ? `*******${d.tc_no.slice(-4)}` : "—"}</td>
                    <td className="p-3">{d.quantity} × {d.animal_type}{Number(d.price_try) > 0 ? ` · ${Number(d.price_try).toLocaleString("tr-TR")} TL` : ""}</td>
                    <td className="p-3"><MarkSentButton donorId={d.id} marked={d.marked_sent} sent={d.send_count > 0} />{d.viewed ? <span className="ml-2 text-xs text-green-700">izlendi</span> : null}</td>
                    {user.role === "admin" ? <td className="p-3"><DeleteXButton action={deleteDonor.bind(null, d.id)} confirmText={`${d.code} - ${d.full_name} silinsin mi?`} label="Bağışçıyı sil" /></td> : null}
                  </tr>
                ))}
                {!donors.length ? <tr><td className="p-8 text-center text-[var(--admin-muted)]" colSpan={8}>Kayıt yok. Sağ üstteki &quot;+ Bağışçı ekle&quot; ile başlayın.</td></tr> : null}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </ManagementShell>
  );
}
