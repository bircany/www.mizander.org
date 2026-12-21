"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Download } from "lucide-react";

const options = [
  { format: "xlsx", label: "Excel (.xlsx)" },
  { format: "csv", label: "CSV (.csv)" },
  { format: "pdf", label: "PDF (.pdf)" },
] as const;

export function DownloadMenu() {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent) => !box.current?.contains(event.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);
  return (
    <div className="relative" ref={box}>
      <button aria-expanded={open} className="inline-flex items-center gap-2 rounded-xl bg-[var(--admin-primary-strong)] px-4 py-2 text-sm font-semibold text-white" onClick={() => setOpen((v) => !v)} type="button">
        <Download className="size-4" />İndir<ChevronDown className="size-4" />
      </button>
      {open ? (
        <ul className="absolute right-0 z-20 mt-2 w-44 overflow-hidden rounded-xl border border-[var(--admin-border)] bg-white shadow-lg">
          {options.map((o) => (
            <li key={o.format}>
              <a className="block px-4 py-2.5 text-sm hover:bg-[var(--admin-surface-soft)]" download href={`/api/kv/export?format=${o.format}`} onClick={() => setOpen(false)}>{o.label}</a>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
