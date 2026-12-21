import Link from "next/link";

const tabs = [
  { href: "/panel/icerikler", label: "Genel bakış" },
  { href: "/panel/metinler", label: "Sayfa metinleri" },
  { href: "/panel/icerik/haberler", label: "Haberler" },
  { href: "/panel/icerik/kategoriler", label: "Kategoriler" },
  { href: "/panel/icerik/sayfalar", label: "Sabit sayfalar" },
  { href: "/panel/icerik/medya", label: "Fotoğraflar" },
  { href: "/panel/seo", label: "SEO · GEO · AEO" },
] as const;

export function PagesTabs({ active }: { active: string }) {
  return (
    <nav aria-label="Sayfalar bölümleri" className="flex flex-wrap gap-2">
      {tabs.map((tab) => (
        <Link
          className={`rounded-full border px-4 py-2 text-sm font-medium ${active === tab.href ? "border-[var(--admin-primary-strong)] bg-[var(--admin-primary-strong)] text-white" : "border-[var(--admin-border)] bg-white"}`}
          href={tab.href}
          key={tab.href}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
