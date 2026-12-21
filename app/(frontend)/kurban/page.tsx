import { SeoJsonLd } from "@/components/seo-json-ld";
import type { Metadata } from "next";
import { withSeo } from "@/lib/seo";

import { DonationAreasBrowser } from "@/components/donations/donation-areas-browser";
import {
  buildDonationAreaCategories,
  getOpenDonationAreas,
  isQurbaniDonationArea,
} from "@/lib/public/donation-areas";
import { getPublicLocale } from "@/lib/i18n";

export const dynamic = "force-dynamic";

const baseMetadata: Metadata = {
  title: "Kurban Bağışı | Mizan Derneği",
  description:
    "Mizan Derneği kurban, adak ve hisse bağışı kampanyalarını inceleyin ve güvenle bağış yapın.",
};

export async function generateMetadata(): Promise<Metadata> {
  return withSeo("/kurban", baseMetadata);
}

async function KurbanPage() {
  const locale = await getPublicLocale();
  const areas = (await getOpenDonationAreas(locale)).filter(isQurbaniDonationArea);

  return (
    <DonationAreasBrowser
      areas={areas}
      categories={buildDonationAreaCategories(areas, locale)}
      locale={locale}
    />
  );
}

export default async function SeoPageWrapper(...args: Parameters<typeof KurbanPage>) {
  return (
    <>
      <SeoJsonLd path="/kurban" />
      {await KurbanPage(...args)}
    </>
  );
}
