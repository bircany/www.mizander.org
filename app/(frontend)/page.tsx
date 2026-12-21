import { HomePage } from "@/components/pages/home-page";
import { SeoJsonLd } from "@/components/seo-json-ld";

export default function Page() {
  return (
    <>
      <SeoJsonLd path="/" />
      <HomePage />
    </>
  );
}
