"use client";

import { useActionState, useMemo, useState } from "react";

import { saveSiteTexts, type SiteTextState } from "@/lib/admin/site-text-actions";

export type TextRow = { key: string; value: string; isOverridden: boolean };

export function SiteTextEditor({ locale, rows }: { locale: string; rows: TextRow[] }) {
  const [state, action, pending] = useActionState<SiteTextState, FormData>(saveSiteTexts, { ok: false, message: "" });
  const [search, setSearch] = useState("");
  const visible = useMemo(() => {
    const q = search.trim().toLocaleLowerCase("tr");
    return q ? rows.filter((r) => r.value.toLocaleLowerCase("tr").includes(q) || r.key.toLowerCase().includes(q)) : rows;
  }, [rows, search]);

  return (
    <form action={action} className="space-y-4">
      <input name="locale" type="hidden" value={locale} />
      <div className="sticky top-0 z-10 flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--admin-border)] bg-white/95 p-3 backdrop-blur">
        <input className="min-w-56 flex-1 rounded-xl border border-[var(--admin-border)] px-4 py-2" onChange={(e) => setSearch(e.target.value)} placeholder="Metinlerde ara…" value={search} />
        <button className="rounded-xl bg-[var(--admin-primary-strong)] px-6 py-2.5 font-semibold text-white disabled:opacity-60" disabled={pending} type="submit">{pending ? "Kaydediliyor…" : "Kaydet ve yayınla"}</button>
        {state.message ? <span className={`text-sm ${state.ok ? "text-green-700" : "text-red-700"}`}>{state.message}</span> : null}
      </div>
      <p className="text-xs text-[var(--admin-muted)]">Kutuyu boşaltıp kaydederseniz metin ilk haline döner.</p>
      <div className="space-y-3">
        {visible.map((row) => (
          <label className="block rounded-2xl border border-[var(--admin-border)] bg-white p-3" key={row.key}>
            <span className="mb-1 flex items-center gap-2 text-[11px] text-[var(--admin-muted)]">
              <code>{row.key}</code>{row.isOverridden ? <span className="rounded-full bg-amber-100 px-2 py-0.5 text-amber-900">değiştirilmiş</span> : null}
            </span>
            {row.value.length > 70 ? (
              <textarea className="w-full rounded-xl border border-[var(--admin-border)] px-3 py-2" defaultValue={row.value} name={`t:${row.key}`} rows={Math.min(6, Math.ceil(row.value.length / 80) + 1)} />
            ) : (
              <input className="w-full rounded-xl border border-[var(--admin-border)] px-3 py-2" defaultValue={row.value} name={`t:${row.key}`} />
            )}
          </label>
        ))}
        {!visible.length ? <p className="p-6 text-center text-sm text-[var(--admin-muted)]">Eşleşen metin yok.</p> : null}
      </div>
    </form>
  );
}
