import { getAllSeo, SEO_PAGES } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const origin = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "") || new URL(request.url).origin;
  const seo = await getAllSeo();
  const lines = ["# Mizan Derneği", "", "> Elbistan merkezli Mizan İnsani Yardım Derneği: Afrika’da yemek ve kurban yardımı, Kur’an kursu ve Mizan Mescidi çalışmaları.", ""];
  for (const page of SEO_PAGES) {
    const record = seo.get(page.path);
    if (record?.noindex) continue;
    const summary = record?.summary || record?.description;
    lines.push(`## ${page.label}`, `${origin}${page.path}`);
    if (summary) lines.push("", summary);
    for (const item of record?.faq ?? []) lines.push("", `- **${item.q}** ${item.a}`);
    lines.push("");
  }
  return new Response(lines.join("\n"), { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=300" } });
}
