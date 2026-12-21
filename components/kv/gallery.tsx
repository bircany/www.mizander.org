"use client";

import { useEffect, useState, useTransition } from "react";
import { CheckCircle2, Play, Trash2, X } from "lucide-react";

import { deleteVideo, renameVideo, sendVideoToDonor } from "@/lib/kv/actions";
import type { KvVideo } from "@/lib/kv/db";

const when = (iso: string) => new Date(iso).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "short" });
const sizeText = (bytes: string) => { const mb = Number(bytes) / 1048576; return mb < 1 ? `${Math.max(1, Math.round(Number(bytes) / 1024))} KB` : `${mb.toFixed(mb < 10 ? 1 : 0)} MB`; };
const nameOf = (v: KvVideo) => v.title || v.original_name;

export function Gallery({ videos, isAdmin }: { videos: KvVideo[]; isAdmin: boolean }) {
  const [selected, setSelected] = useState<KvVideo | null>(null);
  const [playing, setPlaying] = useState<KvVideo | null>(null);
  const [code, setCode] = useState("");
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, start] = useTransition();

  useEffect(() => {
    if (!playing) return;
    const close = (event: KeyboardEvent) => event.key === "Escape" && setPlaying(null);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [playing]);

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
          <div
            className={`relative rounded-2xl border bg-white p-3 text-left transition ${selected?.id === v.id ? "border-[var(--admin-primary-strong)] ring-2 ring-[var(--admin-primary-strong)]" : "border-[var(--admin-border)]"}`}
            key={v.id}
          >
            <div className="relative aspect-video overflow-hidden rounded-xl bg-gray-900">
              <video className="size-full object-cover" muted playsInline preload="metadata" src={`/api/kv/preview/${v.id}#t=0.5`} />
              <button aria-label={`${nameOf(v)} videosunu oynat`} className="absolute inset-0 grid place-items-center bg-black/10 text-white opacity-90 transition hover:bg-black/30" onClick={() => setPlaying(v)} type="button">
                <span className="grid size-11 place-items-center rounded-full bg-black/55"><Play className="size-5 fill-white" /></span>
              </button>
            </div>
            <button className="mt-2 block w-full text-left" onClick={() => { setSelected(v); setResult(null); }} type="button">
              <p className="truncate text-sm font-semibold">{nameOf(v)}</p>
              {v.title ? <p className="truncate text-xs text-[var(--admin-muted)]">{v.original_name}</p> : null}
              <p className="text-xs text-[var(--admin-muted)]">Yüklendi: {when(v.created_at)} · {sizeText(v.size_bytes)}</p>
              <p className="text-xs text-[var(--admin-muted)]">{v.last_sent_at ? `Son gönderim: ${when(v.last_sent_at)}` : "Henüz gönderilmedi"}</p>
              <span className={`mt-1 inline-block text-xs font-medium ${selected?.id === v.id ? "text-[var(--admin-primary-strong)]" : "text-[var(--admin-muted)]"}`}>{selected?.id === v.id ? "Seçildi" : "Göndermek için seç"}</span>
            </button>
            {isAdmin ? (
              <button aria-label={`${nameOf(v)} videosunu sil`} className="absolute left-2 top-2 z-10 grid size-7 place-items-center rounded-full bg-red-600 text-white shadow hover:bg-red-700" disabled={pending} onClick={() => confirm(`"${nameOf(v)}" videosu kalıcı silinsin mi?`) && start(async () => { await deleteVideo(v.id); if (selected?.id === v.id) setSelected(null); })} title="Sil" type="button"><X className="size-4" /></button>
            ) : null}
            {v.sent_count > 0 ? <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-green-600 px-2 py-0.5 text-xs text-white"><CheckCircle2 className="size-3" />{v.sent_count} gönderim</span> : null}
          </div>
        ))}
        {!videos.length ? <p className="col-span-full rounded-2xl border border-dashed p-10 text-center text-[var(--admin-muted)]">Bu filtrede video yok.</p> : null}
      </div>

      <aside className="h-fit space-y-4 rounded-2xl border border-[var(--admin-border)] bg-white p-5 lg:sticky lg:top-4">
        {selected ? (
          <>
            <p className="text-sm text-[var(--admin-muted)]">Seçilen video</p>
            <p className="break-all font-semibold">{nameOf(selected)}</p>
            {isAdmin ? (
              <form action={(formData) => start(async () => { await renameVideo(selected.id, String(formData.get("title") || "")); })} className="flex gap-2" key={selected.id}>
                <input className="min-w-0 flex-1 rounded-xl border border-[var(--admin-border)] px-3 py-2 text-sm" defaultValue={selected.title ?? ""} maxLength={120} name="title" placeholder="Video adı" />
                <button className="rounded-xl border border-[var(--admin-border)] px-3 text-sm font-medium" type="submit">Adı kaydet</button>
              </form>
            ) : null}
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

      {playing ? (
        <div aria-modal="true" className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4" onClick={(event) => event.target === event.currentTarget && setPlaying(null)} role="dialog">
          <div className="w-full max-w-2xl rounded-3xl bg-white p-4 shadow-2xl">
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="truncate font-semibold">{nameOf(playing)}</p>
              <button aria-label="Kapat" onClick={() => setPlaying(null)} type="button"><X className="size-6" /></button>
            </div>
            <video autoPlay className="max-h-[70vh] w-full rounded-xl bg-black" controls playsInline src={`/api/kv/preview/${playing.id}`} />
          </div>
        </div>
      ) : null}
    </div>
  );
}
