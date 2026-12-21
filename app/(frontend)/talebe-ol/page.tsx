import { SeoJsonLd } from "@/components/seo-json-ld";
import type { Metadata } from "next";
import { withSeo } from "@/lib/seo";
import { StudentPage } from "@/components/pages/student-page";

function TalebeOlPage() {
  return <StudentPage />;
}

export default async function SeoPageWrapper(...args: Parameters<typeof TalebeOlPage>) {
  return (
    <>
      <SeoJsonLd path="/talebe-ol" />
      {await TalebeOlPage(...args)}
    </>
  );
}

export async function generateMetadata(): Promise<Metadata> {
  return withSeo("/talebe-ol", {});
}
