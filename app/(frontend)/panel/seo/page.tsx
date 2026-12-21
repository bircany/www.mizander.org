import Link from "next/link";

import { ManagementShell } from "@/components/admin/management-shell";
import { PagesTabs } from "@/components/admin/pages-tabs";
import { PanelPageHeader } from "@/components/admin/panel-ui";
import { SeoAdvice } from "@/components/admin/seo-advice";
import { SeoEditor } from "@/components/admin/seo-editor";
import { requireAdminUser } from "@/lib/admin/data";
import { PANEL_ROUTE_ACCESS } from "@/lib/auth/panel-access";
import { getSeo, SEO_PAGES } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function SeoPage({ searchParams }: { searchParams: Promise<{ sayfa?: string }> }) {
  const user = await requireAdminUser(PANEL_ROUTE_ACCESS.content);
  const { sayfa } = await searchParams;
  const current = SEO_PAGES.find((page) => page.path === sayfa)?.path ?? "/";
  const seo = await getSeo(current);
  const all = await Promise.all(SEO_PAGES.map((page) => getSeo(page.path)));
  const labels = Object.fromEntries(SEO_PAGES.map((page) => [page.path, page.label]));
  return (
    <ManagementShell currentPath="/panel/icerikler" name={user.name || user.email} role={user.role}>
      <div className="space-y-6">
        <PanelPageHeader description="Arama motorları (SEO), yapay zekâ yanıt araçları (GEO) ve soru-cevap kutuları (AEO) için her sayfanın bilgilerini buradan yönetin." eyebrow="Sayfalar" title="SEO · GEO · AEO" />
        <PagesTabs active="/panel/seo" />
        <div className="flex flex-wrap gap-2">
          {SEO_PAGES.map((page) => (
            <Link className={`rounded-lg border px-3 py-1.5 text-sm ${current === page.path ? "border-[var(--admin-primary-strong)] font-semibold" : "border-[var(--admin-border)]"}`} href={`/panel/seo?sayfa=${encodeURIComponent(page.path)}`} key={page.path}>{page.label}</Link>
          ))}
        </div>
        <SeoEditor seo={seo} />
        <SeoAdvice labels={labels} records={all} />
        <p className="text-sm text-[var(--admin-muted)]">Yapay zekâ özetleri <code>/llms.txt</code> adresinde yayınlanır. Arama motoru haritası <code>/sitemap.xml</code> adresindedir.</p>
      </div>
    </ManagementShell>
  );
}
