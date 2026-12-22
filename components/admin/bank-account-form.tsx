"use client";

import { useActionState, useState } from "react";

import { saveBankAccount } from "@/lib/admin/bank-actions";

type Account = { bankName: string; accountHolder: string; iban: string };

export function BankAccountForm({ account }: { account: Account }) {
  const [form, setForm] = useState(account);
  const [state, action, pending] = useActionState(saveBankAccount, { message: null, success: false });
  const field = (name: keyof Account, label: string, placeholder: string) => (
    <label className="block">
      <span className="admin-label">{label}</span>
      <input className="admin-input" name={name} onChange={(event) => setForm({ ...form, [name]: event.target.value })} placeholder={placeholder} required value={form[name]} />
    </label>
  );

  return (
    <form action={action} className="admin-card max-w-xl space-y-4">
      {field("bankName", "Banka adı", "Örn. Ziraat Bankası")}
      {field("accountHolder", "Hesap sahibi (tam ünvan)", "Derneğin resmi adı")}
      {field("iban", "IBAN", "TR00 0000 0000 0000 0000 0000 00")}
      {state.message ? <p className={state.success ? "text-sm text-emerald-700" : "text-sm text-red-700"} role="status">{state.message}</p> : null}
      <button className="admin-action-button" disabled={pending} type="submit">{pending ? "Kaydediliyor…" : "Kaydet ve yayınla"}</button>
    </form>
  );
}
