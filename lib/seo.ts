import "server-only";

import type { Metadata } from "next";
import { unstable_cache, revalidateTag } from "next/cache";

import { deliveryQuery } from "@/lib/delivery/db";

export const SEO_TAG = "site-seo";

export const SEO_PAGES = [
  { path: "/", label: "Anasayfa" },
  { path: "/bagis", label: "Bağış" },
  { path: "/kurban", label: "Kurban" },
  { path: "/haberler", label: "Haberler" },
  { path: "/hakkimizda", label: "Hakkımızda" },
  { path: "/iletisim", label: "İletişim" },
  { path: "/talebe-ol", label: "Talebe ol" },
] as const;

export type SeoFaq = { q: string; a: string };
export type SeoRecord = {
  path: string;
  title: string;
  description: string;
  keywords: string;
  og_image: string;
  canonical: string;
  noindex: boolean;
  summary: string;
  faq: SeoFaq[];
};

export const EMPTY_SEO = (path: string): SeoRecord => ({ path, title: "", description: "", keywords: "", og_image: "", canonical: "", noindex: false, summary: "", faq: [] });

let schemaReady: Promise<void> | null = null;
export function ensureSeoSchema() {
  schemaReady ??= deliveryQuery(`
    create table if not exists site_seo (
      path text primary key,
      title text not null default '',
      description text not null default '',
      keywords text not null default '',
      og_image text not null default '',
      canonical text not null default '',
      noindex boolean not null default false,
      summary text not null default '',
      faq jsonb not null default '[]'::jsonb,
      updated_at timestamptz not null default now()
    );
    alter table site_seo enable row level security;
  `).then(() => undefined).catch((error) => {
    schemaReady = null;
    throw error;
  });
  return schemaReady;
}

const loadAll = unstable_cache(
  async (): Promise<SeoRecord[]> => {
    try {
      await ensureSeoSchema();
      const result = await deliveryQuery<SeoRecord>("select path, title, description, keywords, og_image, canonical, noindex, summary, faq from site_seo");
      return result.rows.map((row) => ({ ...row, faq: Array.isArray(row.faq) ? row.faq : [] }));
    } catch {
      return [];
    }
  },
  ["site-seo-all"],
  { tags: [SEO_TAG], revalidate: 300 },
);

export async function getAllSeo() {
  const rows = await loadAll();
  return new Map(rows.map((row) => [row.path, row]));
}

export async function getSeo(path: string) {
  return (await getAllSeo()).get(path) ?? EMPTY_SEO(path);
}

export function refreshSeoCache() {
  revalidateTag(SEO_TAG, { expire: 0 });
}

export async function withSeo(path: string, fallback: Metadata): Promise<Metadata> {
  const seo = await getSeo(path);
  const title = seo.title || (typeof fallback.title === "string" ? fallback.title : undefined);
  const description = seo.description || fallback.description || undefined;
  return {
    ...fallback,
    ...(title ? { title } : {}),
    ...(description ? { description } : {}),
    ...(seo.keywords ? { keywords: seo.keywords.split(",").map((k) => k.trim()).filter(Boolean) } : {}),
    ...(seo.canonical ? { alternates: { canonical: seo.canonical } } : {}),
    ...(seo.noindex ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      ...(fallback.openGraph ?? {}),
      ...(title ? { title } : {}),
      ...(description ? { description } : {}),
      ...(seo.og_image ? { images: [seo.og_image] } : {}),
    },
  };
}
