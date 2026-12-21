"use client";

import { X } from "lucide-react";
import { useTransition } from "react";

export function DeleteXButton({ action, confirmText, label }: { action: () => Promise<void>; confirmText: string; label: string }) {
  const [pending, start] = useTransition();
  return (
    <button aria-label={label} className="grid size-7 place-items-center rounded-full bg-red-50 text-red-700 hover:bg-red-600 hover:text-white disabled:opacity-50" disabled={pending} onClick={(event) => { event.preventDefault(); event.stopPropagation(); if (confirm(confirmText)) start(() => action()); }} title={label} type="button">
      <X className="size-4" />
    </button>
  );
}
