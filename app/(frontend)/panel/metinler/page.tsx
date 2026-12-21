import Link from "next/link";

import { ManagementShell } from "@/components/admin/management-shell";
import { PagesTabs } from "@/components/admin/pages-tabs";
import { PanelPageHeader } from "@/components/admin/panel-ui";
import { SiteTextEditor } from "@/components/admin/site-text-editor";
import { requireAdminUser } from "@/lib/admin/data";
import { deliveryQuery } from "@/lib/delivery/db";
import { flattenMessages, SITE_TEXT_SECTIONS } from "@/lib/site-texts-shared";
import trMessages from "@/messages/tr.json";
import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";

export const dynamic = "force-dynamic";

const bundles = { tr: trMessages, en: enMessages, ar: arMessages } as const;
const locales = [{ key: "tr", label: "Türkçe" }, { key: "en", label: "English" }, { key: "ar", label: "العربية" }] as const;

export default async function SiteTextsPage({ searchParams }: { searchParams: Promise<{ bolum?: string; dil?: string }> }) {
  const user = await requireAdminUser(["admin"]);
  const params = await searchParams;
  const section = params.bolum && params.bolum in SITE_TEXT_SECTIONS ? params.bolum : "home";
  const locale = (params.dil && params.dil in bundles ? params.dil : "tr") as keyof typeof bundles;

  const defaults = flattenMessages(bundles[locale]);
  const overrides = Object.fromEntries(
    (await deliveryQuery<{ key: string; value: string }>("select key, value from site_texts where locale = $1", [locale]).catch(() => ({ rows: [] as { key: string; value: string }[] }))).rows.map((r) => [r.key, r.value]),
  );
  const rows = Object.keys(defaults)
    .filter((k) => k.startsWith(`${section}.`))
    .map((key) => ({ key, value: overrides[key] ?? defaults[key], isOverridden: key in overrides }));
  const chip = (active: boolean) => `rounded-full border px-4 py-2 text-sm font-medium ${active ? "border-[var(--admin-primary-strong)] bg-[var(--admin-primary-strong)] text-white" : "border-[var(--admin-border)] bg-white"}`;

  return (
    <ManagementShell currentPath="/panel/icerikler" name={user.name || user.email} role={user.role}>
      <div className="space-y-6">
        <PanelPageHeader eyebrow="Site" title="Sayfa metinleri" description="Anasayfa, Hakkımızda, Kurban ve diğer sayfaların yazılarını buradan değiştirin. Kaydedince site hemen güncellenir." />
        <PagesTabs active="/panel/metinler" />
        <div className="flex flex-wrap gap-2">
          {Object.entries(SITE_TEXT_SECTIONS).map(([key, label]) => <Link className={chip(section === key)} href={`/panel/metinler?bolum=${key}&dil=${locale}`} key={key}>{label}</Link>)}
        </div>
        <div className="flex gap-2">
          {locales.map((l) => <Link className={chip(locale === l.key)} href={`/panel/metinler?bolum=${section}&dil=${l.key}`} key={l.key}>{l.label}</Link>)}
        </div>
        <SiteTextEditor key={`${section}-${locale}`} locale={locale} rows={rows} />
        <p className="text-sm text-[var(--admin-muted)]">Arama motoru ve yapay zekâ ayarları için <Link className="font-medium underline" href="/panel/seo">SEO · GEO · AEO</Link> sekmesini kullanın.</p>
      </div>
    </ManagementShell>
  );
}
