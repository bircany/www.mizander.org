import Link from "next/link";

import { ManagementShell } from "@/components/admin/management-shell";
import { PanelPageHeader } from "@/components/admin/panel-ui";
import { Gallery } from "@/components/kv/gallery";
import { requireAdminUser } from "@/lib/admin/data";
import { PANEL_ROUTE_ACCESS } from "@/lib/auth/panel-access";
import { listVideos } from "@/lib/kv/db";

export const dynamic = "force-dynamic";

const tabs = [
  { key: "today", label: "Bugün" },
  { key: "yesterday", label: "Dün" },
  { key: "all", label: "Tümü" },
] as const;

export default async function KvGalleryPage({ searchParams }: { searchParams: Promise<{ gun?: string; gonderilmemis?: string }> }) {
  const user = await requireAdminUser(PANEL_ROUTE_ACCESS.kvGallery);
  const { gun, gonderilmemis } = await searchParams;
  const day = tabs.some((t) => t.key === gun) ? (gun as "today" | "yesterday" | "all") : "today";
  const unsent = gonderilmemis === "1";
  const videos = await listVideos(day, unsent);
  const href = (d: string, u: boolean) => `/panel/kurban/galeri?gun=${d}${u ? "&gonderilmemis=1" : ""}`;
  const chip = (active: boolean) => `rounded-full border px-4 py-2 text-sm font-medium ${active ? "border-[var(--admin-primary-strong)] bg-[var(--admin-primary-strong)] text-white" : "border-[var(--admin-border)] bg-white"}`;
  return (
    <ManagementShell currentPath="/panel/kurban/galeri" name={user.name || user.email} role={user.role}>
      <div className="space-y-6">
        <PanelPageHeader eyebrow="Kurban Video" title="Galeri ve Gönder" description="Videoyu seçin, bağışçının kodunu yazın, gönderin. Telefon numarasını sistem zaten biliyor." />
        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => <Link className={chip(day === t.key)} href={href(t.key, unsent)} key={t.key}>{t.label}</Link>)}
          <Link className={chip(unsent)} href={href(day, !unsent)}>Sadece gönderilmemişler</Link>
        </div>
        <Gallery isAdmin={user.role === "admin"} videos={videos} />
      </div>
    </ManagementShell>
  );
}
