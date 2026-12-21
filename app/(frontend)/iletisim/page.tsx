import { SeoJsonLd } from "@/components/seo-json-ld";
import type { Metadata } from "next";
import { withSeo } from "@/lib/seo";
import { ContactPage } from "@/components/pages/contact-page";

function IletisimPage() {
  return <ContactPage />;
}

export default async function SeoPageWrapper(...args: Parameters<typeof IletisimPage>) {
  return (
    <>
      <SeoJsonLd path="/iletisim" />
      {await IletisimPage(...args)}
    </>
  );
}

export async function generateMetadata(): Promise<Metadata> {
  return withSeo("/iletisim", {});
}
