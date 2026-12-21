"use client";

import { useActionState } from "react";

import { saveSeo, type SeoState } from "@/lib/admin/seo-actions";
import type { SeoRecord } from "@/lib/seo";

const input = "mt-1 w-full rounded-xl border border-[var(--admin-border)] bg-white px-3 py-2.5 text-sm";

export function SeoEditor({ seo }: { seo: SeoRecord }) {
  const [state, action, pending] = useActionState<SeoState, FormData>(saveSeo, { ok: false, message: "" });
  const faq = [...seo.faq, ...Array.from({ length: Math.max(0, 3 - seo.faq.length) }, () => ({ q: "", a: "" }))].slice(0, 8);
  const titleLen = seo.title.length;
  return (
    <form action={action} className="space-y-5 rounded-2xl border border-[var(--admin-border)] bg-white p-5" key={seo.path}>
      <input name="path" type="hidden" value={seo.path} />
      <div className="grid gap-4 md:grid-cols-2">
        <label className="block text-sm font-medium">Sayfa başlığı (SEO)<input className={input} defaultValue={seo.title} maxLength={120} name="title" placeholder="Boşsa varsayılan başlık kullanılır" /><span className="text-xs text-[var(--admin-muted)]">İdeal 50-60 karakter{titleLen ? ` · şu an ${titleLen}` : ""}</span></label>
        <label className="block text-sm font-medium">Anahtar kelimeler<input className={input} defaultValue={seo.keywords} maxLength={300} name="keywords" placeholder="kurban bağışı, elbistan dernek, zekat" /><span className="text-xs text-[var(--admin-muted)]">Virgülle ayırın</span></label>
      </div>
      <label className="block text-sm font-medium">Meta açıklama<textarea className={input} defaultValue={seo.description} maxLength={320} name="description" rows={2} /><span className="text-xs text-[var(--admin-muted)]">İdeal 140-160 karakter. Arama sonuçlarında görünür.</span></label>
      <label className="block text-sm font-medium">GEO özeti (yapay zekâ için kısa, net tanım)<textarea className={input} defaultValue={seo.summary} maxLength={1200} name="summary" placeholder="Örn. Mizan İnsani Yardım Derneği, Elbistan merkezli, kurban ve zekat bağışlarını …" rows={3} /><span className="text-xs text-[var(--admin-muted)]">ChatGPT, Gemini gibi araçların siteyi doğru tanıması için /llms.txt dosyasına yazılır.</span></label>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="block text-sm font-medium">Paylaşım görseli (OG)<input className={input} defaultValue={seo.og_image} name="og_image" placeholder="https://… veya /gorsel.jpg" /></label>
        <label className="block text-sm font-medium">Kanonik adres<input className={input} defaultValue={seo.canonical} name="canonical" placeholder="https://mizander.org/kurban" /></label>
      </div>
      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold">Sık sorulan sorular (AEO)</legend>
        <p className="text-xs text-[var(--admin-muted)]">Sorulan soru ve kısa cevap. Arama motorlarına FAQ olarak bildirilir. Boş bırakılan satırlar kaydedilmez.</p>
        {faq.map((item, i) => (
          <div className="grid gap-2 md:grid-cols-[1fr_1.4fr]" key={i}>
            <input className={input} defaultValue={item.q} name={`faq_q_${i}`} placeholder={`${i + 1}. Soru`} />
            <input className={input} defaultValue={item.a} name={`faq_a_${i}`} placeholder="Cevap" />
          </div>
        ))}
      </fieldset>
      <label className="flex items-center gap-2 text-sm font-medium"><input className="size-4" defaultChecked={seo.noindex} name="noindex" type="checkbox" />Bu sayfayı arama motorlarında gizle (noindex)</label>
      <div className="flex items-center gap-3">
        <button className="rounded-xl bg-[var(--admin-primary-strong)] px-6 py-2.5 font-semibold text-white disabled:opacity-60" disabled={pending} type="submit">{pending ? "Kaydediliyor…" : "Kaydet"}</button>
        {state.message ? <span className={`text-sm ${state.ok ? "text-green-700" : "text-red-700"}`}>{state.message}</span> : null}
      </div>
    </form>
  );
}
