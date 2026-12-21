"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Plus, X } from "lucide-react";

import { createDonor, type KvState } from "@/lib/kv/actions";

const field = "mt-1 w-full rounded-xl border border-[var(--admin-border)] bg-white px-4 py-3 text-base";

export function AddDonorButton({ animalTypes }: { animalTypes: string[] }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<KvState, FormData>(createDonor, { ok: false, message: "" });
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => { if (state.ok) form.current?.reset(); }, [state]);

  return (
    <>
      <button className="inline-flex items-center gap-2 rounded-xl bg-[var(--admin-primary-strong)] px-5 py-3 font-semibold text-white shadow" onClick={() => setOpen(true)} type="button">
        <Plus className="size-5" />Bağışçı ekle
      </button>
      {open ? (
        <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/40 p-4" onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
          <form action={action} className="w-full max-w-lg space-y-4 rounded-3xl bg-white p-6 shadow-2xl" ref={form}>
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold">Yeni bağışçı (tek kişi)</h3>
              <button aria-label="Kapat" onClick={() => setOpen(false)} type="button"><X className="size-6" /></button>
            </div>
            <label className="block text-sm font-medium">Ad Soyad *<input autoFocus className={field} name="full_name" required /></label>
            <label className="block text-sm font-medium">WhatsApp telefonu *<input className={field} inputMode="tel" name="phone" placeholder="0555 123 45 67" required /></label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm font-medium">Kurban türü
                <select className={field} name="animal_type">{animalTypes.map((t) => <option key={t}>{t}</option>)}</select>
              </label>
              <label className="block text-sm font-medium">Adet<input className={field} defaultValue={1} min={1} name="quantity" type="number" /></label>
            </div>
            <label className="block text-sm font-medium">TC kimlik no (isteğe bağlı)<input className={field} inputMode="numeric" maxLength={11} name="tc_no" /></label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm font-medium">E-posta (ops.)<input className={field} inputMode="email" name="email" type="email" /></label>
              <label className="block text-sm font-medium">Adına kesilecek kişi (ops.)<input className={field} name="on_behalf_of" /></label>
            </div>
            <div className="grid grid-cols-2 items-end gap-3">
              <label className="block text-sm font-medium">Ödeme şekli
                <select className={field} name="payment_method"><option value="">Seçiniz</option><option>Kart</option><option>Havale/EFT</option><option>Nakit</option></select>
              </label>
              <label className="flex items-center gap-2 pb-3 text-sm font-medium"><input className="size-5" name="proxy_confirmed" type="checkbox" />Vekalet alındı</label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm font-medium">Fiyat (TL)<input className={field} inputMode="decimal" name="price_try" placeholder="0" /></label>
              <label className="block text-sm font-medium">Not<input className={field} name="note" /></label>
            </div>
            <button className="w-full rounded-xl bg-[var(--admin-primary-strong)] py-3 text-lg font-semibold text-white disabled:opacity-60" disabled={pending} type="submit">{pending ? "Kaydediliyor…" : "Kaydet"}</button>
            {state.message ? (
              <p className={`rounded-xl p-3 text-sm ${state.ok ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"}`}>
                {state.message} {state.code ? <>Kod: <strong className="text-lg">{state.code}</strong></> : null}
              </p>
            ) : null}
          </form>
        </div>
      ) : null}
    </>
  );
}
