"use server";

import { revalidatePath } from "next/cache";

import { requireAdminUser } from "@/lib/admin/data";
import { deliveryQuery } from "@/lib/delivery/db";
import { ensureSeoSchema, refreshSeoCache, SEO_PAGES, type SeoFaq } from "@/lib/seo";

export type SeoState = { ok: boolean; message: string };

export async function saveSeo(_: SeoState, formData: FormData): Promise<SeoState> {
  await requireAdminUser(["admin"]);
  const path = String(formData.get("path") || "");
  if (!SEO_PAGES.some((page) => page.path === path)) return { ok: false, message: "Geçersiz sayfa." };
  const text = (name: string, max: number) => String(formData.get(name) || "").trim().slice(0, max);
  const faq: SeoFaq[] = [];
  for (let i = 0; i < 8; i++) {
    const q = text(`faq_q_${i}`, 200);
    const a = text(`faq_a_${i}`, 1000);
    if (q && a) faq.push({ q, a });
  }
  const og = text("og_image", 500);
  const canonical = text("canonical", 500);
  if ((og && !/^(https?:\/\/|\/)/.test(og)) || (canonical && !/^https?:\/\//.test(canonical))) return { ok: false, message: "Görsel ve kanonik adres http(s):// ile başlamalı." };
  try {
    await ensureSeoSchema();
    await deliveryQuery(
      `insert into site_seo (path, title, description, keywords, og_image, canonical, noindex, summary, faq, updated_at)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb, now())
       on conflict (path) do update set title=$2, description=$3, keywords=$4, og_image=$5, canonical=$6, noindex=$7, summary=$8, faq=$9::jsonb, updated_at=now()`,
      [path, text("title", 120), text("description", 320), text("keywords", 300), og, canonical, formData.get("noindex") === "on", text("summary", 1200), JSON.stringify(faq)],
    );
    refreshSeoCache();
    revalidatePath(path);
    revalidatePath("/panel/seo");
    return { ok: true, message: "Kaydedildi. Değişiklik siteye yansıdı." };
  } catch {
    return { ok: false, message: "Kaydedilemedi, tekrar deneyin." };
  }
}
