-- Hisseli kurban grupları (en fazla 7 hissedar) ve harici depolama alanı.
create sequence if not exists kv_group_code_seq start 1;

create table if not exists kv_groups (
  id bigserial primary key,
  code text not null unique,
  note text,
  created_by text,
  created_at timestamptz not null default now()
);
alter table kv_groups enable row level security;

alter table kv_donors add column if not exists group_id bigint references kv_groups(id) on delete set null;
create index if not exists kv_donors_group_idx on kv_donors (group_id);

alter table kv_videos add column if not exists storage text not null default 'local' check (storage in ('local','s3'));

create or replace function kv_enforce_group_size() returns trigger language plpgsql as $$
begin
  if new.group_id is not null and (select count(*) from kv_donors where group_id = new.group_id and id <> new.id) >= 7 then
    raise exception 'Bir grupta en fazla 7 hissedar olabilir.';
  end if;
  return new;
end $$;
drop trigger if exists kv_donors_group_size on kv_donors;
create trigger kv_donors_group_size before insert or update of group_id on kv_donors
  for each row execute function kv_enforce_group_size();
