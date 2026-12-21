"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";

import { GuideDiagram } from "@/components/admin/guide-diagram";

const guides = [
  ["Video yükleme", "Kesim videolarını telefondan veya bilgisayardan toplu yükleyin", "/panel/kurban/yukle"],
  ["Bağışçılar ve gruplar", "Bağışçı kaydı, TC kimlik, tek kod ve en fazla 7 kişilik grup oluşturma", "/panel/kurban/bagiscilar"],
  ["Galeri ve gönder", "Galeriden videoyu seçin, bağışçı kodunu girin, WhatsApp ile otomatik gönderin", "/panel/kurban/galeri"],
  ["Rapor", "Bağışçıları, gönderim ve izlenme durumunu İndir menüsünden Excel, CSV veya PDF olarak alın", "/panel/kurban/rapor"],
  ["Ödemeler", "Siteden gelen bağışlar; havale yapanları onaylayın", "/panel/odemeler"],
  ["Sayfalar ve SEO", "Sayfa metinleri, haberler, sabit sayfalar; SEO, GEO ve AEO ayarları", "/panel/icerikler"],
  ["Posta kutusu", "info@mizander.org adresine gelen postaları okuyun", "/panel/mesajlar"],
  ["WhatsApp bağlantısı", "Telefonu QR ile bağlayın, bağlantı durumunu izleyin", "/panel/whatsapp"],
];

export function HelpCenter() {
  const [query, setQuery] = useState("");
  const results = useMemo(() => guides.filter(([title, description]) => `${title} ${description}`.toLocaleLowerCase("tr-TR").includes(query.toLocaleLowerCase("tr-TR"))), [query]);
  return <div className="space-y-5">
    <label className="relative block"><Search aria-hidden="true" className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--admin-muted)]" /><input className="admin-input pl-10" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Rehberlerde ara" /></label>
    <div className="grid gap-4 md:grid-cols-2">{results.map(([title, description, href]) => <Link className="admin-card transition hover:-translate-y-0.5" href={href} key={title}><h2 className="font-semibold text-[var(--admin-text)]">{title}</h2><p className="mt-2 text-sm leading-6 text-[var(--admin-muted)]">{description}</p></Link>)}</div>
    <GuideDiagram />
    <section className="admin-card"><p className="admin-eyebrow">Kurban video rehberi</p><ol className="mt-4 grid gap-2 text-sm leading-6 text-[var(--admin-muted)] md:grid-cols-2">{["Saha (Ahmet): Video Yükle sayfasından kesim videolarını seçer, her birine ad verip yükler.", "Yönetici (Mehmet): Bağışçılar sayfasında bağışçıyı kaydeder; sistem tek kod verir (K-0001).", "Birlikte kurban: \"Grup oluştur\" ile en fazla 7 kişiyi tek grup koduna (G-0001) bağlayın.", "Galeri ve Gönder sayfasında videoyu seçin.", "Bağışçı veya grup kodunu girin.", "Gönder'e basın: video bağlantısı WhatsApp ile kişiye gider.", "Gönderilenler işaretlenir; Excel / Rapor sayfasından indirip kontrol edin.", "WhatsApp gitmezse WhatsApp Bağlantısı sayfasından durumu kontrol edin."].map((step, index) => <li key={step}><span className="mr-2 font-mono text-[var(--admin-primary)]">{String(index + 1).padStart(2, "0")}</span>{step}</li>)}</ol></section>
    <section className="admin-card"><p className="font-semibold text-[var(--admin-text)]">Destek iletişimi</p><p className="text-sm text-[var(--admin-muted)]">İletişim: <a href="https://softartstudios.com/" target="_blank" rel="noopener noreferrer" className="text-[var(--admin-primary)] hover:underline">softartstudios.com</a></p></section>
  </div>;
}
