import { SeoJsonLd } from "@/components/seo-json-ld";
import type { Metadata } from "next";
import { withSeo } from "@/lib/seo";
import { NewsListClient } from "@/components/news/news-list-client";
import { getPublicLocale } from "@/lib/i18n";
import { getActiveNewsCategories, getPublishedNews } from "@/lib/public/news";

export const dynamic = "force-dynamic";

async function HaberlerPage() {
  const locale = await getPublicLocale();
  const [posts, categories] = await Promise.all([getPublishedNews(locale), getActiveNewsCategories(locale)]);
  return <NewsListClient categories={categories} posts={posts} />;
}

export default async function SeoPageWrapper(...args: Parameters<typeof HaberlerPage>) {
  return (
    <>
      <SeoJsonLd path="/haberler" />
      {await HaberlerPage(...args)}
    </>
  );
}

export async function generateMetadata(): Promise<Metadata> {
  return withSeo("/haberler", {});
}
