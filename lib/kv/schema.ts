import "server-only";

import { deliveryQuery } from "@/lib/delivery/db";

let ready: Promise<void> | null = null;

export const DEFAULT_ANIMAL_TYPES = ["Büyükbaş", "Küçükbaş", "Koç", "Keçi", "Adak", "Akika", "Şükür"];

/** Idempotent DDL so the panel can add fields without a manual migration step. */
export function ensureKvSchema() {
  ready ??= (async () => {
    await deliveryQuery(`
      alter table kv_donors add column if not exists email text;
      alter table kv_donors add column if not exists on_behalf_of text;
      alter table kv_donors add column if not exists proxy_confirmed boolean not null default false;
      alter table kv_donors add column if not exists payment_method text;
      alter table kv_videos add column if not exists title text;
      create table if not exists kv_animal_types (
        name text primary key,
        sort_order serial,
        created_at timestamptz not null default now()
      );
      alter table kv_animal_types enable row level security;
    `);
    for (const name of DEFAULT_ANIMAL_TYPES) {
      await deliveryQuery("insert into kv_animal_types (name) values ($1) on conflict do nothing", [name]);
    }
  })().catch((error) => {
    ready = null;
    throw error;
  });
  return ready;
}

export async function listAnimalTypes() {
  await ensureKvSchema();
  const result = await deliveryQuery<{ name: string }>("select name from kv_animal_types order by sort_order");
  return result.rows.map((row) => row.name);
}
