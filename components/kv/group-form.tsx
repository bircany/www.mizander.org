"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Users, X } from "lucide-react";

import { createGroup, type KvState } from "@/lib/kv/actions";

const field = "mt-1 w-full rounded-xl border border-[var(--admin-border)] bg-white px-3 py-2.5 text-base";

export function AddGroupButton() {
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState(2);
  const [state, action, pending] = useActionState<KvState, FormData>(createGroup, { ok: false, message: "" });
  const form = useRef<HTMLFormElement>(null);

  const [formKey, setFormKey] = useState(0);
  useEffect(() => { if (state.ok) form.current?.reset(); }, [state]);

  return (
    <>
      <button className="inline-flex items-center gap-2 rounded-xl border-2 border-[var(--admin-primary-strong)] bg-white px-5 py-3 font-semibold text-[var(--admin-primary-strong)]" onClick={() => setOpen(true)} type="button">
        <Users className="size-5" />Grup oluştur
      </button>
      {open ? (
        <div className="fixed inset-0 z-50 grid place-items-start overflow-y-auto bg-black/40 p-4 sm:place-items-center" onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
          <form action={action} className="w-full max-w-2xl space-y-4 rounded-3xl bg-white p-6 shadow-2xl" key={formKey} ref={form}>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-semibold">Hisseli kurban grubu</h3>
                <p className="text-sm text-[var(--admin-muted)]">Aynı kurbana ortak olan 1-7 kişiyi girin. Hepsine tek grup kodu verilir.</p>
              </div>
              <button aria-label="Kapat" onClick={() => { setOpen(false); if (state.ok) { setRows(2); setFormKey((k) => k + 1); } }} type="button"><X className="size-6" /></button>
            </div>
            <label className="block text-sm font-medium">Kurban türü
              <select className={field} name="animal_type"><option>Büyükbaş</option><option>Küçükbaş</option><option>Koç</option><option>Adak</option><option>Akika</option></select>
            </label>
            <div className="space-y-3">
              {Array.from({ length: rows }, (_, i) => i + 1).map((n) => (
                <div className="grid grid-cols-2 gap-2 rounded-2xl border border-[var(--admin-border)] p-3 sm:grid-cols-[1.4fr_1fr_1fr_0.8fr]" key={n}>
                  <label className="col-span-2 text-xs font-medium sm:col-span-1">{n}. Ad Soyad<input className={field} name={`name_${n}`} required={n === 1} /></label>
                  <label className="text-xs font-medium">Telefon<input className={field} inputMode="tel" name={`phone_${n}`} placeholder="0555…" required={n === 1} /></label>
                  <label className="text-xs font-medium">TC (ops.)<input className={field} inputMode="numeric" maxLength={11} name={`tc_${n}`} /></label>
                  <label className="text-xs font-medium">Fiyat TL<input className={field} inputMode="decimal" name={`price_${n}`} /></label>
                </div>
              ))}
              {rows < 7 ? <button className="rounded-xl border border-dashed border-[var(--admin-border)] px-4 py-2 text-sm font-medium" onClick={() => setRows((r) => Math.min(7, r + 1))} type="button">+ Hissedar ekle ({rows}/7)</button> : <p className="text-sm text-[var(--admin-muted)]">En fazla 7 hissedar.</p>}
            </div>
            <label className="block text-sm font-medium">Not (isteğe bağlı)<input className={field} name="note" /></label>
            <button className="w-full rounded-xl bg-[var(--admin-primary-strong)] py-3 text-lg font-semibold text-white disabled:opacity-60" disabled={pending} type="submit">{pending ? "Kaydediliyor…" : "Grubu kaydet"}</button>
            {state.message ? (
              <p className={`rounded-xl p-3 text-sm ${state.ok ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"}`}>
                {state.message} {state.code ? <>Grup kodu: <strong className="text-lg">{state.code}</strong></> : null}
              </p>
            ) : null}
          </form>
        </div>
      ) : null}
    </>
  );
}
