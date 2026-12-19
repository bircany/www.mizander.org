"use client";

import { useRef, useState } from "react";
import { CheckCircle2, Upload, XCircle } from "lucide-react";

type Item = { name: string; size: number; progress: number; status: "waiting" | "uploading" | "done" | "error"; error?: string };

function xhrPut(url: string, file: File, headers: Record<string, string>, onProgress: (p: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    for (const [k, v] of Object.entries(headers)) xhr.setRequestHeader(k, v);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) return resolve();
      try { reject(new Error(JSON.parse(xhr.responseText).error)); } catch { reject(new Error("Yükleme başarısız.")); }
    };
    xhr.onerror = () => reject(new Error("Bağlantı koptu. Tekrar deneyin."));
    xhr.send(file);
  });
}

async function postJson(url: string, body: unknown) {
  const response = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Yükleme başlatılamadı.");
  return data;
}

async function putFile(file: File, onProgress: (p: number) => void) {
  const init = await postJson("/api/kv/upload/init", { name: file.name, size: file.size });
  if (init.mode === "s3") {
    await xhrPut(init.uploadUrl, file, { "content-type": init.contentType }, onProgress);
    await postJson("/api/kv/upload/complete", { key: init.key, name: file.name });
    return;
  }
  await xhrPut(`/api/kv/upload?name=${encodeURIComponent(file.name)}`, file, {}, onProgress);
}

export function UploadForm({ todayCount }: { todayCount: number }) {
  const input = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [busy, setBusy] = useState(false);
  const done = items.filter((i) => i.status === "done").length;

  async function start(files: FileList | null) {
    if (!files?.length || busy) return;
    const list = Array.from(files);
    setItems(list.map((f) => ({ name: f.name, size: f.size, progress: 0, status: "waiting" })));
    setBusy(true);
    for (let i = 0; i < list.length; i++) {
      const update = (patch: Partial<Item>) => setItems((cur) => cur.map((it, idx) => (idx === i ? { ...it, ...patch } : it)));
      update({ status: "uploading" });
      try {
        await putFile(list[i], (progress) => update({ progress }));
        update({ status: "done", progress: 100 });
      } catch (error) {
        update({ status: "error", error: error instanceof Error ? error.message : "Hata" });
      }
    }
    setBusy(false);
    if (input.current) input.current.value = "";
  }

  return (
    <div className="space-y-5">
      <input accept="video/*" className="hidden" multiple onChange={(e) => start(e.target.files)} ref={input} type="file" />
      <button
        className="flex w-full flex-col items-center justify-center gap-3 rounded-3xl bg-[var(--admin-primary-strong)] px-6 py-14 text-white shadow-lg transition active:scale-[0.99] disabled:opacity-60"
        disabled={busy}
        onClick={() => input.current?.click()}
        type="button"
      >
        <Upload className="size-12" />
        <span className="text-2xl font-semibold">{busy ? "Yükleniyor… sayfayı kapatmayın" : "Videoları Seç"}</span>
        <span className="text-sm opacity-80">Telefonunuzdan bir veya birden çok video seçin</span>
      </button>
      <p className="text-center text-sm text-[var(--admin-muted)]">Bugün yüklenen: <strong>{todayCount + done}</strong> video</p>
      <ul className="space-y-2">
        {items.map((item, index) => (
          <li className="rounded-2xl border border-[var(--admin-border)] bg-white p-3" key={index}>
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="truncate font-medium">{item.name}</span>
              {item.status === "done" ? <CheckCircle2 className="size-5 shrink-0 text-green-600" /> : item.status === "error" ? <XCircle className="size-5 shrink-0 text-red-600" /> : <span className="shrink-0 text-xs">{item.status === "waiting" ? "Sırada" : `%${item.progress}`}</span>}
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-gray-100"><div className={`h-full ${item.status === "error" ? "bg-red-500" : "bg-green-600"}`} style={{ width: `${item.progress}%` }} /></div>
            {item.error ? <p className="mt-1 text-xs text-red-700">{item.error}</p> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
