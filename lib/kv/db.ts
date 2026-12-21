import "server-only";

import { deliveryQuery } from "@/lib/delivery/db";
import { ensureKvSchema } from "@/lib/kv/schema";

export type KvDonor = {
  id: string;
  code: string;
  full_name: string;
  phone: string;
  tc_no: string | null;
  email: string | null;
  on_behalf_of: string | null;
  proxy_confirmed: boolean;
  payment_method: string | null;
  animal_type: string;
  quantity: number;
  price_try: string;
  note: string | null;
  marked_sent: boolean;
  group_id: string | null;
  group_code: string | null;
  created_at: string;
  send_count: number;
  last_sent_at: string | null;
  viewed: boolean;
};

export type KvVideo = {
  id: string;
  title: string | null;
  original_name: string;
  size_bytes: string;
  uploaded_by: string | null;
  created_at: string;
  sent_count: number;
  last_sent_at: string | null;
};

const donorSelect = `
  select d.id::text, d.code, d.full_name, d.phone, d.tc_no, d.email, d.on_behalf_of, d.proxy_confirmed, d.payment_method, d.animal_type, d.quantity, d.price_try::text, d.note, d.marked_sent, d.group_id::text, g.code as group_code,
    d.created_at::text,
    (select count(*)::int from kv_sends s where s.donor_id = d.id and s.status = 'sent') as send_count,
    (select max(s.sent_at)::text from kv_sends s where s.donor_id = d.id and s.status = 'sent') as last_sent_at,
    exists(select 1 from kv_sends s where s.donor_id = d.id and s.viewed_at is not null) as viewed
  from kv_donors d left join kv_groups g on g.id = d.group_id`;

export async function listDonors(search = "") {
  await ensureKvSchema();
  const q = search.trim();
  const result = q
    ? await deliveryQuery<KvDonor>(
        `${donorSelect} where d.code ilike $1 or d.full_name ilike $1 or g.code ilike $1 or d.phone like $2 or d.tc_no like $1 order by d.id desc limit 300`,
        [`%${q}%`, `%${q.replace(/\D/g, "") || "__"}%`],
      )
    : await deliveryQuery<KvDonor>(`${donorSelect} order by d.id desc limit 300`);
  return result.rows;
}

export async function findDonorByCode(code: string) {
  await ensureKvSchema();
  const result = await deliveryQuery<KvDonor>(`${donorSelect} where upper(d.code) = upper($1)`, [code.trim()]);
  return result.rows[0] ?? null;
}

export async function listVideos(day: "today" | "yesterday" | "all" = "all", unsentOnly = false) {
  await ensureKvSchema();
  const where: string[] = [];
  if (day === "today") where.push("v.created_at >= date_trunc('day', now())");
  if (day === "yesterday") where.push("v.created_at >= date_trunc('day', now()) - interval '1 day' and v.created_at < date_trunc('day', now())");
  if (unsentOnly) where.push("not exists(select 1 from kv_sends s where s.video_id = v.id and s.status = 'sent')");
  const result = await deliveryQuery<KvVideo>(
    `select v.id::text, v.title, v.original_name, v.size_bytes::text, v.uploaded_by, v.created_at::text,
       (select count(*)::int from kv_sends s where s.video_id = v.id and s.status = 'sent') as sent_count,
       (select max(s.sent_at)::text from kv_sends s where s.video_id = v.id and s.status = 'sent') as last_sent_at
     from kv_videos v ${where.length ? `where ${where.join(" and ")}` : ""} order by v.created_at desc limit 500`,
  );
  return result.rows;
}

export async function dashboardCounts() {
  const result = await deliveryQuery<{ donors: number; videos: number; today: number; sent: number }>(
    `select (select count(*)::int from kv_donors) donors,
            (select count(*)::int from kv_videos) videos,
            (select count(*)::int from kv_videos where created_at >= date_trunc('day', now())) today,
            (select count(*)::int from kv_sends where status = 'sent') sent`,
  );
  return result.rows[0];
}

export type KvGroup = { id: string; code: string; members: number; names: string; animal_type: string | null; created_at: string };

export async function listGroups() {
  await ensureKvSchema();
  const result = await deliveryQuery<KvGroup>(
    `select g.id::text, g.code, g.created_at::text, max(d.animal_type) as animal_type, count(d.id)::int as members, coalesce(string_agg(d.full_name || ' (' || d.code || ')', ', ' order by d.id), '') as names
     from kv_groups g left join kv_donors d on d.group_id = g.id group by g.id order by g.id desc limit 200`,
  );
  return result.rows;
}

export async function findGroupMembers(code: string) {
  await ensureKvSchema();
  const result = await deliveryQuery<KvDonor>(
    `${donorSelect} where upper(g.code) = upper($1) order by d.id`,
    [code.trim()],
  );
  return result.rows;
}
