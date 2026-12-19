-- Basit kurban video sistemi: bağışçılar, ham videolar, gönderimler.
create sequence if not exists kv_donor_code_seq start 1;

create table if not exists kv_donors (
  id bigserial primary key,
  code text not null unique,
  full_name text not null,
  phone text not null,
  animal_type text not null default 'Büyükbaş',
  quantity integer not null default 1 check (quantity > 0),
  price_try numeric(12,2) not null default 0 check (price_try >= 0),
  note text,
  marked_sent boolean not null default false,
  created_by text,
  created_at timestamptz not null default now()
);
create index if not exists kv_donors_phone_idx on kv_donors (phone);
create index if not exists kv_donors_name_idx on kv_donors (lower(full_name));

create table if not exists kv_videos (
  id bigserial primary key,
  original_name text not null,
  stored_name text not null unique,
  mime_type text not null,
  size_bytes bigint not null check (size_bytes > 0),
  uploaded_by text,
  created_at timestamptz not null default now()
);
create index if not exists kv_videos_created_idx on kv_videos (created_at desc);

create table if not exists kv_sends (
  id bigserial primary key,
  donor_id bigint not null references kv_donors(id) on delete cascade,
  video_id bigint not null references kv_videos(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','sent','failed')),
  error text,
  sent_by text,
  sent_at timestamptz,
  viewed_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists kv_sends_donor_idx on kv_sends (donor_id);
create index if not exists kv_sends_video_idx on kv_sends (video_id);

alter table kv_donors enable row level security;
alter table kv_videos enable row level security;
alter table kv_sends enable row level security;
