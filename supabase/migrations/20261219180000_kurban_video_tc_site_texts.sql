-- Bağışçıya TC kimlik no; panelden düzenlenebilir site metinleri.
alter table kv_donors add column if not exists tc_no text check (tc_no is null or tc_no ~ '^[1-9][0-9]{10}$');
create index if not exists kv_donors_tc_idx on kv_donors (tc_no) where tc_no is not null;

create table if not exists site_texts (
  locale text not null check (locale in ('tr','en','ar')),
  key text not null,
  value text not null,
  updated_by text,
  updated_at timestamptz not null default now(),
  primary key (locale, key)
);
alter table site_texts enable row level security;
