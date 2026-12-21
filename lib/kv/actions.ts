"use server";

import { revalidatePath } from "next/cache";
import { unlink } from "node:fs/promises";
import { parsePhoneNumberFromString } from "libphonenumber-js/min";

import { requireAdminUser } from "@/lib/admin/data";
import { deliveryQuery, withDeliveryTransaction } from "@/lib/delivery/db";
import { issueDonorVideoToken } from "@/lib/delivery/tokens";
import { isValidTurkishIdentityNumber, normalizeTurkishIdentityNumber } from "@/lib/turkish-identity";
import { ensureKvSchema } from "@/lib/kv/schema";
import { findDonorByCode, findGroupMembers, type KvDonor } from "@/lib/kv/db";
import { getPayloadClient } from "@/lib/payload";
import { kvDeleteObject, kvVideoPath } from "@/lib/kv/storage";
import { sendEvolutionText } from "@/lib/qurbani/evolution";

export type KvState = { ok: boolean; message: string; code?: string };

function normalizePhone(value: string) {
  const raw = value.trim();
  const parsed = parsePhoneNumberFromString(raw.startsWith("+") ? raw : raw.replace(/^0+/, ""), "TR");
  if (!parsed?.isValid()) throw new Error("Telefon numarası geçerli değil. Örnek: 0555 123 45 67");
  return parsed.number;
}

function normalizeTc(value: FormDataEntryValue | null) {
  const digits = normalizeTurkishIdentityNumber(String(value || ""));
  if (!digits) return null;
  if (!isValidTurkishIdentityNumber(digits)) throw new Error("TC kimlik numarası geçerli değil.");
  return digits;
}

function siteUrl() {
  return (
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXT_PUBLIC_BASE_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "http://localhost:3000"
  ).replace(/\/$/, "");
}

export async function createDonor(_: KvState, formData: FormData): Promise<KvState> {
  const user = await requireAdminUser(["admin"]);
  try {
    const fullName = String(formData.get("full_name") || "").trim();
    if (fullName.length < 3) throw new Error("Ad soyad yazın.");
    const phone = normalizePhone(String(formData.get("phone") || ""));
    const animal = String(formData.get("animal_type") || "Büyükbaş").trim().slice(0, 60) || "Büyükbaş";
    const quantity = Math.max(1, Math.min(500, Number.parseInt(String(formData.get("quantity") || "1"), 10) || 1));
    const price = Number(String(formData.get("price_try") || "0").replace(/\./g, "").replace(",", "."));
    if (!Number.isFinite(price) || price < 0) throw new Error("Fiyat geçerli değil.");
    const note = String(formData.get("note") || "").trim().slice(0, 500) || null;

    const tc = normalizeTc(formData.get("tc_no"));
    const email = String(formData.get("email") || "").trim().slice(0, 200) || null;
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("E-posta geçerli değil.");
    const onBehalf = String(formData.get("on_behalf_of") || "").trim().slice(0, 200) || null;
    const proxy = formData.get("proxy_confirmed") === "on";
    const method = String(formData.get("payment_method") || "").trim().slice(0, 40) || null;
    await ensureKvSchema();
    const result = await deliveryQuery<{ code: string }>(
      `insert into kv_donors (code, full_name, phone, tc_no, animal_type, quantity, price_try, note, created_by, email, on_behalf_of, proxy_confirmed, payment_method)
       values ('K-' || lpad(nextval('kv_donor_code_seq')::text, 4, '0'), $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) returning code`,
      [fullName, phone, tc, animal, quantity, price, note, user.email, email, onBehalf, proxy, method],
    );
    revalidatePath("/panel/kurban/bagiscilar");
    return { ok: true, message: `${fullName} kaydedildi.`, code: result.rows[0].code };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Kayıt yapılamadı." };
  }
}

export async function createAnimalType(_: KvState, formData: FormData): Promise<KvState> {
  await requireAdminUser(["admin"]);
  const name = String(formData.get("name") || "").trim().slice(0, 60);
  if (name.length < 2) return { ok: false, message: "Tür adını yazın." };
  await ensureKvSchema();
  await deliveryQuery("insert into kv_animal_types (name) values ($1) on conflict do nothing", [name]);
  revalidatePath("/panel/kurban/bagiscilar");
  return { ok: true, message: `"${name}" eklendi.` };
}

/** Bir hisseli kurbanın 1-7 hissedarını tek seferde kaydeder ve tek grup kodu verir. */
export async function createGroup(_: KvState, formData: FormData): Promise<KvState> {
  const user = await requireAdminUser(["admin"]);
  try {
    const animal = String(formData.get("animal_type") || "Büyükbaş").trim().slice(0, 60) || "Büyükbaş";
    const note = String(formData.get("note") || "").trim().slice(0, 500) || null;
    const members: { name: string; phone: string; tc: string | null; price: number }[] = [];
    for (let i = 1; i <= 7; i++) {
      const name = String(formData.get(`name_${i}`) || "").trim();
      const rawPhone = String(formData.get(`phone_${i}`) || "").trim();
      if (!name && !rawPhone) continue;
      if (name.length < 3) throw new Error(`${i}. hissedar: ad soyad yazın.`);
      let phone: string;
      try { phone = normalizePhone(rawPhone); } catch { throw new Error(`${i}. hissedar (${name}): telefon geçerli değil.`); }
      let tc: string | null;
      try { tc = normalizeTc(formData.get(`tc_${i}`)); } catch { throw new Error(`${i}. hissedar (${name}): TC kimlik numarası geçerli değil.`); }
      const price = Number(String(formData.get(`price_${i}`) || "0").replace(/\./g, "").replace(",", "."));
      members.push({ name, phone, tc, price: Number.isFinite(price) && price > 0 ? price : 0 });
    }
    if (!members.length) throw new Error("En az bir hissedar girin.");
    await ensureKvSchema();

    const result = await withDeliveryTransaction(async (client) => {
      const g = await client.query<{ id: string; code: string }>(
        "insert into kv_groups (code, note, created_by) values ('G-' || lpad(nextval('kv_group_code_seq')::text, 4, '0'), $1, $2) returning id::text, code",
        [note, user.email],
      );
      const codes: string[] = [];
      for (const m of members) {
        const d = await client.query<{ code: string }>(
          `insert into kv_donors (code, full_name, phone, tc_no, animal_type, quantity, price_try, created_by, group_id)
           values ('K-' || lpad(nextval('kv_donor_code_seq')::text, 4, '0'), $1, $2, $3, $4, 1, $5, $6, $7) returning code`,
          [m.name, m.phone, m.tc, animal, m.price, user.email, g.rows[0].id],
        );
        codes.push(d.rows[0].code);
      }
      return { groupCode: g.rows[0].code, codes };
    });
    revalidatePath("/panel/kurban/bagiscilar");
    return { ok: true, message: `${members.length} hissedar kaydedildi. Kişi kodları: ${result.codes.join(", ")}.`, code: result.groupCode };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Grup kaydedilemedi." };
  }
}

export async function toggleMarkedSent(donorId: string) {
  await requireAdminUser(["admin"]);
  await deliveryQuery("update kv_donors set marked_sent = not marked_sent where id = $1", [donorId]);
  revalidatePath("/panel/kurban/bagiscilar");
  revalidatePath("/panel/kurban/rapor");
}

async function sendToDonor(donor: KvDonor, videoId: string, sentBy: string) {
  const send = (
    await deliveryQuery<{ id: string }>(
      "insert into kv_sends (donor_id, video_id, sent_by) values ($1, $2, $3) returning id::text",
      [donor.id, videoId, sentBy],
    )
  ).rows[0];

  const { token } = issueDonorVideoToken({ messageId: send.id, videoId });
  const link = `${siteUrl()}/izle/${token}`;
  const text =
    `Selamün aleykum ${donor.full_name},\n\n` +
    `Mizan Derneği aracılığıyla yaptığınız ${donor.animal_type} kurban bağışınızın (kod: ${donor.code}) kesim videosunu aşağıdaki bağlantıdan izleyebilirsiniz:\n\n${link}\n\n` +
    `Allah kabul etsin.`;

  try {
    await sendEvolutionText(donor.phone, text);
    await deliveryQuery("update kv_sends set status = 'sent', sent_at = now() where id = $1", [send.id]);
  } catch (error) {
    const message = error instanceof Error ? error.message : "WhatsApp gönderilemedi.";
    await deliveryQuery("update kv_sends set status = 'failed', error = $2 where id = $1", [send.id, message.slice(0, 400)]);
    throw new Error(message);
  }
}

/** K-0001 gibi bir kod tek kişiye, G-0001 gibi bir grup kodu gruptaki herkese gönderir. */
export async function sendVideoToDonor(videoId: string, rawCode: string): Promise<KvState> {
  const user = await requireAdminUser(["admin"]);
  try {
    const code = rawCode.trim();
    const video = (await deliveryQuery<{ id: string }>("select id::text from kv_videos where id = $1", [videoId])).rows[0];
    if (!video) throw new Error("Video bulunamadı.");

    const isGroup = /^g-/i.test(code);
    const donors = isGroup ? await findGroupMembers(code) : [await findDonorByCode(code)].filter((d): d is KvDonor => Boolean(d));
    if (!donors.length) throw new Error(isGroup ? `"${code}" kodlu grup bulunamadı veya boş.` : `"${code}" kodlu bağışçı bulunamadı.`);

    const failed: string[] = [];
    for (const donor of donors) {
      try {
        await sendToDonor(donor, video.id, user.email);
      } catch (error) {
        failed.push(`${donor.full_name}: ${error instanceof Error ? error.message : "hata"}`);
      }
    }
    revalidatePath("/panel/kurban/galeri");
    revalidatePath("/panel/kurban/bagiscilar");
    const okCount = donors.length - failed.length;
    if (failed.length) {
      return { ok: false, message: `${okCount}/${donors.length} kişiye gönderildi. Gönderilemeyen: ${failed.join("; ")}` };
    }
    return {
      ok: true,
      message: isGroup
        ? `${code} grubundaki ${okCount} kişiye gönderildi.`
        : `${donors[0].full_name} (${donors[0].code}) kişisine gönderildi.`,
    };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Gönderilemedi." };
  }
}

export async function renameVideo(videoId: string, title: string) {
  await requireAdminUser(["admin"]);
  await ensureKvSchema();
  await deliveryQuery("update kv_videos set title = $2 where id = $1", [videoId, title.trim().slice(0, 120) || null]);
  revalidatePath("/panel/kurban/galeri");
}

export async function deleteVideo(videoId: string) {
  await requireAdminUser(["admin"]);
  const row = (await deliveryQuery<{ stored_name: string; storage: string }>("delete from kv_videos where id = $1 returning stored_name, storage", [videoId])).rows[0];
  if (row?.storage === "s3") await kvDeleteObject(row.stored_name).catch(() => undefined);
  else if (row) await unlink(kvVideoPath(row.stored_name)).catch(() => undefined);
  revalidatePath("/panel/kurban/galeri");
}

export async function deleteDonor(donorId: string) {
  await requireAdminUser(["admin"]);
  await deliveryQuery("delete from kv_sends where donor_id = $1", [donorId]);
  await deliveryQuery("delete from kv_donors where id = $1", [donorId]);
  revalidatePath("/panel/kurban/bagiscilar");
}

export async function deleteGroup(groupId: string) {
  await requireAdminUser(["admin"]);
  await deliveryQuery("delete from kv_sends where donor_id in (select id from kv_donors where group_id = $1)", [groupId]);
  await deliveryQuery("delete from kv_donors where group_id = $1", [groupId]);
  await deliveryQuery("delete from kv_groups where id = $1", [groupId]);
  revalidatePath("/panel/kurban/bagiscilar");
}

export async function deleteContactMessage(id: string) {
  await requireAdminUser(["admin"]);
  const payload = await getPayloadClient();
  await payload.delete({ collection: "contact-messages" as never, id, overrideAccess: true } as never);
  revalidatePath("/panel/mesajlar");
}
