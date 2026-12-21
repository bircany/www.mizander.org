import Link from "next/link";
import { CheckCircle2, Lightbulb } from "lucide-react";

import type { SeoRecord } from "@/lib/seo";

type Check = { ok: boolean; text: string };

const LOCAL = /elbistan|kahramanmaraş|kahramanmaras/i;

function checksFor(seo: SeoRecord): Check[] {
  const title = seo.title.trim();
  const description = seo.description.trim();
  const faqText = seo.faq.map((item) => `${item.q} ${item.a}`).join(" ");
  const faqCount = seo.faq.filter((item) => item.q.trim() && item.a.trim()).length;
  return [
    { ok: title.length >= 30 && title.length <= 65, text: `Başlık 30–65 karakter olmalı (şu an ${title.length}).` },
    { ok: description.length >= 90 && description.length <= 165, text: `Açıklama 90–165 karakter olmalı (şu an ${description.length}).` },
    { ok: LOCAL.test(`${title} ${description}`), text: "Başlık veya açıklamada “Elbistan” geçmeli; yerel aramalarda (ör. “Elbistan dernek”) çıkmak için gerekir." },
    { ok: seo.keywords.trim().split(",").filter(Boolean).length >= 4 && LOCAL.test(seo.keywords), text: "En az 4 anahtar kelime olmalı ve biri Elbistan içermeli." },
    { ok: seo.summary.trim().length >= 120 && LOCAL.test(seo.summary), text: "GEO özeti 120+ karakter olmalı ve derneğin Elbistan merkezli olduğunu söylemeli (yapay zekâ yanıtları bu metni kullanır)." },
    { ok: faqCount >= 3, text: `En az 3 soru-cevap girin (şu an ${faqCount}); AEO için “Elbistan'da ...” biçiminde sorular yazın.` },
    { ok: LOCAL.test(faqText), text: "Sorulardan en az birinde Elbistan geçmeli." },
    { ok: !seo.noindex, text: "Sayfa arama motorlarına açık olmalı (noindex kapalı)." },
  ];
}

export function SeoAdvice({ records, labels }: { records: SeoRecord[]; labels: Record<string, string> }) {
  const rows = records.map((seo) => {
    const checks = checksFor(seo);
    return { seo, checks, score: checks.filter((c) => c.ok).length };
  });
  return (
    <section className="admin-card space-y-4">
      <div className="flex items-center gap-2"><Lightbulb className="size-5 text-[var(--admin-primary-strong)]" /><h2 className="font-semibold">Öneriler (Elbistan odaklı)</h2></div>
      <ul className="space-y-3">
        {rows.map(({ seo, checks, score }) => {
          const open = checks.filter((c) => !c.ok);
          return (
            <li className="rounded-xl border border-[var(--admin-border)] p-3" key={seo.path}>
              <div className="flex items-center justify-between gap-3">
                <Link className="font-medium hover:underline" href={`/panel/seo?sayfa=${encodeURIComponent(seo.path)}`}>{labels[seo.path] ?? seo.path}</Link>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${open.length ? "bg-amber-100 text-amber-800" : "bg-green-100 text-green-800"}`}>{score}/{checks.length}</span>
              </div>
              {open.length ? (
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[var(--admin-muted)]">{open.map((c) => <li key={c.text}>{c.text}</li>)}</ul>
              ) : (
                <p className="mt-2 flex items-center gap-1.5 text-sm text-green-700"><CheckCircle2 className="size-4" />Tüm öneriler karşılanmış.</p>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
