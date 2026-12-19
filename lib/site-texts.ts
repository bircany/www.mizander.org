import "server-only";

import { unstable_cache } from "next/cache";

import { deliveryQuery } from "@/lib/delivery/db";

export type SiteTextOverrides = Record<"tr" | "en" | "ar", Record<string, string>>;

export const SITE_TEXTS_TAG = "site-texts";

export const getSiteTextOverrides = unstable_cache(
  async (): Promise<SiteTextOverrides> => {
    const empty: SiteTextOverrides = { tr: {}, en: {}, ar: {} };
    try {
      const result = await deliveryQuery<{ locale: "tr" | "en" | "ar"; key: string; value: string }>("select locale, key, value from site_texts");
      for (const row of result.rows) empty[row.locale][row.key] = row.value;
    } catch {
      // Tablo henüz yoksa site varsayılan metinlerle açılır.
    }
    return empty;
  },
  ["site-text-overrides"],
  { tags: [SITE_TEXTS_TAG], revalidate: 300 },
);
