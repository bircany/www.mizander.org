"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, Film, Trash2 } from "lucide-react";

import { deleteVideo, sendVideoToDonor } from "@/lib/kv/actions";
import type { KvVideo } from "@/lib/kv/db";

export function Gallery({ videos, isAdmin }: { videos: KvVideo[]; isAdmin: boolean }) {
  const [selected, setSelected] = useState<KvVideo | null>(null);
  const [code, setCode] = useState("");
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, start] = useTransition();

  function send() {
    if (!selected || !code.trim()) return;
    start(async () => {
      const r = await sendVideoToDonor(selected.id, code);
      setResult(r);
      if (r.ok) setCode("");
    });
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_22rem]">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
        {videos.map((v) => (
          <button
            className={`relative rounded-2xl border bg-white p-3 text-left transition ${selected?.id === v.id ? "border-[var(--admin-primary-strong)] ring-2 ring-[var(--admin-primary-strong)]" : "border-[var(--admin-border)]"}`}
            key={v.id}
            onClick={() => { setSelected(v); setResult(null); }}
            type="button"
          >
            <div className="grid aspect-video place-items-center rounded-xl bg-gray-100"><Film className="size-8 text-gray-400" /></div>
            <p className="mt-2 truncate text-sm font-medium">{v.original_name}</p>
            <p className="text-xs text-[var(--admin-muted)]">{new Date(v.created_at).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "short" })} · {(Number(v.size_bytes) / 1048576).toFixed(0)} MB</p>
            {v.sent_count > 0 ? <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-green-600 px-2 py-0.5 text-xs text-white"><CheckCircle2 className="size-3" />Gönderildi</span> : null}
          </button>
        ))}
        {!videos.length ? <p className="col-span-full rounded-2xl border border-dashed p-10 text-center text-[var(--admin-muted)]">Bu filtrede video yok.</p> : null}
      </div>

      <aside className="h-fit space-y-4 rounded-2xl border border-[var(--admin-border)] bg-white p-5 lg:sticky lg:top-4">
        {selected ? (
          <>
            <p className="text-sm text-[var(--admin-muted)]">Seçilen video</p>
            <p className="break-all font-semibold">{selected.original_name}</p>
            {selected.sent_count > 0 ? <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">Bu video daha önce {selected.sent_count} kişiye gönderilmiş.</p> : null}
            <label className="block text-sm font-medium">Bağışçı kodu veya grup kodu
              <input className="mt-1 w-full rounded-xl border border-[var(--admin-border)] px-4 py-3 text-xl uppercase" onChange={(e) => setCode(e.target.value)} placeholder="K-0001 veya G-0001" value={code} />
            </label>
            <button className="w-full rounded-xl bg-[var(--admin-primary-strong)] py-3 text-lg font-semibold text-white disabled:opacity-60" disabled={pending || !code.trim()} onClick={send} type="button">{pending ? "Gönderiliyor…" : "WhatsApp ile Gönder"}</button>
            {result ? <p className={`rounded-xl p-3 text-sm ${result.ok ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"}`}>{result.message}</p> : null}
            {isAdmin ? (
              <button className="flex items-center gap-1 text-xs text-red-700" onClick={() => confirm("Video kalıcı silinsin mi?") && start(async () => { await deleteVideo(selected.id); setSelected(null); })} type="button"><Trash2 className="size-3" />Videoyu sil</button>
            ) : null}
          </>
        ) : <p className="text-sm text-[var(--admin-muted)]">Soldan bir video seçin, sonra bağışçının kodunu yazıp gönderin.</p>}
      </aside>
    </div>
  );
}
