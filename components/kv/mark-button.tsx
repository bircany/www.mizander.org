"use client";

import { useTransition } from "react";

import { toggleMarkedSent } from "@/lib/kv/actions";

export function MarkSentButton({ donorId, marked, sent }: { donorId: string; marked: boolean; sent: boolean }) {
  const [pending, start] = useTransition();
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
      <input checked={marked || sent} className="size-5" disabled={pending || sent} onChange={() => start(() => toggleMarkedSent(donorId))} type="checkbox" />
      {sent ? "Gönderildi" : marked ? "İşaretli" : "Gönderilmedi"}
    </label>
  );
}
