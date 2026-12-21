"use client";

import Link from "next/link";
import { useEffect } from "react";

import { useCart } from "@/lib/cart-context";
import { useLanguage } from "@/lib/language-context";
import { formatCurrency } from "@/lib/utils";

const TEXT = {
  tr: { title: "Sepetiniz", added: "Sepete eklendi", total: "Toplam", go: "Sepete git", more: "Alışverişe devam et", remove: "Kaldır", empty: "Sepetiniz boş." },
  en: { title: "Your cart", added: "Added to cart", total: "Total", go: "Go to cart", more: "Keep browsing", remove: "Remove", empty: "Your cart is empty." },
  ar: { title: "سلتك", added: "تمت الإضافة إلى السلة", total: "المجموع", go: "اذهب إلى السلة", more: "متابعة التصفح", remove: "إزالة", empty: "سلتك فارغة." },
} as const;

export default function CartDrawer() {
  const { items, totalAmount, drawerOpen, setDrawerOpen, removeItem } = useCart();
  const { locale } = useLanguage();
  const text = TEXT[locale as keyof typeof TEXT] ?? TEXT.tr;

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setDrawerOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen, setDrawerOpen]);

  if (!drawerOpen) return null;
  const currency = items[0]?.currency ?? "TRY";

  return (
    <div aria-label={text.title} aria-modal="true" className="fixed inset-0 z-[120]" role="dialog">
      <button aria-label="Close" className="absolute inset-0 bg-black/40" onClick={() => setDrawerOpen(false)} type="button" />
      <aside className={`absolute top-0 flex h-full w-[22rem] max-w-[92vw] flex-col bg-white shadow-2xl ${locale === "ar" ? "left-0" : "right-0"}`}>
        <header className="flex items-center justify-between border-b border-outline-variant/20 px-5 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">{text.added}</p>
            <h2 className="text-lg font-semibold text-on-surface">{text.title}</h2>
          </div>
          <button aria-label="Close" className="rounded-full p-2 hover:bg-surface-container" onClick={() => setDrawerOpen(false)} type="button">
            <span className="material-symbols-outlined">close</span>
          </button>
        </header>
        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {items.length === 0 ? <p className="text-sm text-on-surface-variant">{text.empty}</p> : null}
          {items.map((item) => (
            <div className="flex items-start justify-between gap-3 rounded-xl border border-outline-variant/20 p-3" key={item.campaignId}>
              <div>
                <p className="font-medium text-on-surface">{item.title}</p>
                <p className="text-sm text-on-surface-variant">{item.quantity > 1 ? `${item.quantity} × ` : ""}{formatCurrency(item.amount, item.currency)}</p>
              </div>
              <button className="text-xs text-on-surface-variant underline" onClick={() => removeItem(item.campaignId)} type="button">{text.remove}</button>
            </div>
          ))}
        </div>
        <footer className="space-y-3 border-t border-outline-variant/20 p-5">
          <div className="flex items-center justify-between font-semibold"><span>{text.total}</span><span>{formatCurrency(totalAmount, currency)}</span></div>
          <Link className="flex w-full items-center justify-center rounded-xl bg-secondary px-5 py-3 font-semibold text-white" href="/odeme" onClick={() => setDrawerOpen(false)}>{text.go}</Link>
          <button className="w-full rounded-xl border border-outline-variant/40 px-5 py-3 text-sm font-medium" onClick={() => setDrawerOpen(false)} type="button">{text.more}</button>
        </footer>
      </aside>
    </div>
  );
}
