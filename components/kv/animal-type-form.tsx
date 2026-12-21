"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Tag, X } from "lucide-react";

import { createAnimalType, type KvState } from "@/lib/kv/actions";

export function AddAnimalTypeButton({ animalTypes }: { animalTypes: string[] }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<KvState, FormData>(createAnimalType, { ok: false, message: "" });
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state.ok) form.current?.reset(); }, [state]);
  return (
    <>
      <button className="inline-flex items-center gap-2 rounded-xl border border-[var(--admin-border)] bg-white px-5 py-3 font-semibold" onClick={() => setOpen(true)} type="button">
        <Tag className="size-5" />Kurban / bağış türü ekle
      </button>
      {open ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
          <form action={action} className="w-full max-w-md space-y-4 rounded-3xl bg-white p-6 shadow-2xl" ref={form}>
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold">Tür ekle</h3>
              <button aria-label="Kapat" onClick={() => setOpen(false)} type="button"><X className="size-6" /></button>
            </div>
            <p className="text-sm text-[var(--admin-muted)]">Mevcut: {animalTypes.join(", ")}</p>
            <input autoFocus className="w-full rounded-xl border border-[var(--admin-border)] px-4 py-3" maxLength={60} name="name" placeholder="Örn. Vacip, Şifa, Sadaka" required />
            <button className="w-full rounded-xl bg-[var(--admin-primary-strong)] py-3 font-semibold text-white disabled:opacity-60" disabled={pending} type="submit">{pending ? "Ekleniyor…" : "Ekle"}</button>
            {state.message ? <p className={`rounded-xl p-3 text-sm ${state.ok ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"}`}>{state.message}</p> : null}
          </form>
        </div>
      ) : null}
    </>
  );
}
