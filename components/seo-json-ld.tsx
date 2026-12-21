import { getSeo } from "@/lib/seo";

/** Emits FAQPage structured data (AEO) when the panel defines questions for a page. */
export async function SeoJsonLd({ path }: { path: string }) {
  const seo = await getSeo(path);
  const faq = seo.faq.filter((item) => item.q && item.a);
  if (!faq.length) return null;
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((item) => ({ "@type": "Question", name: item.q, acceptedAnswer: { "@type": "Answer", text: item.a } })),
  };
  return <script dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} type="application/ld+json" />;
}
