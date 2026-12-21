"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";

import type { UnifiedDonationRow } from "@/lib/admin/unified-panel-data";
import { formatCurrency } from "@/lib/utils";

const statusText: Record<string, string> = { paid: "Ödendi", pending: "Bekliyor", pending_review: "Onay bekliyor", failed: "Başarısız", refunded: "İade edildi", cancelled: "İptal" };

export function PaymentDetailButton({ donation }: { donation: UnifiedDonationRow }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  const rows: [string, string][] = [
    ["Bağışçı", donation.donorName],
    ["Telefon", donation.phone],
    ["E-posta", donation.email],
    ["Adres", donation.address],
    ["Bağış", donation.campaign],
    ["Adet", donation.quantity ? String(donation.quantity) : ""],
    ["Tutar", formatCurrency(donation.amount, donation.currency)],
    ["Durum", statusText[donation.status] ?? donation.status],
    ["Makbuz no", donation.receipt],
    ["Kaynak", donation.manual ? "Elle girilen" : "Web sitesi"],
    ["Ödeme oturumu", donation.paymentSessionId],
    ["Tarih", donation.createdAt ? new Date(donation.createdAt).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" }) : ""],
    ["Not", donation.note],
  ];

  return (
    <>
      <button className="text-left font-medium text-[var(--admin-primary-strong)] underline-offset-2 hover:underline" onClick={() => setOpen(true)} type="button">
        {donation.donorName || "—"}
      </button>
      {open ? (
        <div aria-modal="true" className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/40 p-4" onClick={(event) => event.target === event.currentTarget && setOpen(false)} role="dialog">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-xl font-semibold">Ödeme detayı</h3>
                <p className="text-sm text-[var(--admin-muted)]">{donation.receipt}</p>
              </div>
              <button aria-label="Kapat" onClick={() => setOpen(false)} type="button"><X className="size-6" /></button>
            </div>
            <dl className="mt-4 divide-y divide-[var(--admin-border)] text-sm">
              {rows.filter(([, value]) => value).map(([label, value]) => (
                <div className="grid grid-cols-[130px_1fr] gap-3 py-2" key={label}>
                  <dt className="text-[var(--admin-muted)]">{label}</dt>
                  <dd className="break-words font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      ) : null}
    </>
  );
}
