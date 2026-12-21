import { SeoJsonLd } from "@/components/seo-json-ld";
import type { Metadata } from "next";
import { withSeo } from "@/lib/seo";
import { AboutPage } from "@/components/pages/about-page";

function HakkimizdaPage() {
  return <AboutPage />;
}

export default async function SeoPageWrapper(...args: Parameters<typeof HakkimizdaPage>) {
  return (
    <>
      <SeoJsonLd path="/hakkimizda" />
      {await HakkimizdaPage(...args)}
    </>
  );
}

export async function generateMetadata(): Promise<Metadata> {
  return withSeo("/hakkimizda", {});
}
