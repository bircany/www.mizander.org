"use server";

import { revalidatePath, revalidateTag } from "next/cache";

import { requireAdminUser } from "@/lib/admin/data";
import { withDeliveryTransaction } from "@/lib/delivery/db";
import { flattenMessages } from "@/lib/site-texts-shared";
import { SITE_TEXTS_TAG } from "@/lib/site-texts";
import trMessages from "@/messages/tr.json";
import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";

export type SiteTextState = { ok: boolean; message: string };

const bundles = { tr: trMessages, en: enMessages, ar: arMessages } as const;

export async function saveSiteTexts(_: SiteTextState, formData: FormData): Promise<SiteTextState> {
  const user = await requireAdminUser(["admin"]);
  const locale = String(formData.get("locale") || "tr") as keyof typeof bundles;
  if (!(locale in bundles)) return { ok: false, message: "Dil geçersiz." };
  const defaults = flattenMessages(bundles[locale]);

  try {
    let changed = 0;
    await withDeliveryTransaction(async (client) => {
      for (const [field, raw] of formData.entries()) {
        if (!field.startsWith("t:")) continue;
        const key = field.slice(2);
        if (!(key in defaults)) continue;
        const value = String(raw).replace(/\r\n/g, "\n").trim();
        if (!value || value === defaults[key]) {
          const r = await client.query("delete from site_texts where locale = $1 and key = $2", [locale, key]);
          changed += r.rowCount ?? 0;
        } else {
          const r = await client.query(
            `insert into site_texts (locale, key, value, updated_by) values ($1, $2, $3, $4)
             on conflict (locale, key) do update set value = excluded.value, updated_by = excluded.updated_by, updated_at = now()
             where site_texts.value is distinct from excluded.value`,
            [locale, key, value.slice(0, 4000), user.email],
          );
          changed += r.rowCount ?? 0;
        }
      }
    });
    revalidateTag(SITE_TEXTS_TAG, "max");
    revalidatePath("/", "layout");
    return { ok: true, message: changed ? `${changed} değişiklik kaydedildi. Site güncellendi.` : "Değişiklik yok." };
  } catch {
    return { ok: false, message: "Kaydedilemedi. Lütfen tekrar deneyin." };
  }
}

