import ExcelJS from "exceljs";

import { requireAdminUser } from "@/lib/admin/data";
import { deliveryQuery } from "@/lib/delivery/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  await requireAdminUser(["admin"]);
  const rows = (
    await deliveryQuery<{
      code: string; tc_no: string | null; group_code: string | null; full_name: string; phone: string; animal_type: string; quantity: number; price_try: string;
      note: string | null; created_at: string; sent: boolean; last_sent_at: string | null; viewed: boolean; send_count: number;
    }>(
      `select d.code, d.tc_no, g.code as group_code, d.full_name, d.phone, d.animal_type, d.quantity, d.price_try::text, d.note, d.created_at::text,
         (d.marked_sent or exists(select 1 from kv_sends s where s.donor_id = d.id and s.status = 'sent')) as sent,
         (select max(s.sent_at)::text from kv_sends s where s.donor_id = d.id and s.status = 'sent') as last_sent_at,
         exists(select 1 from kv_sends s where s.donor_id = d.id and s.viewed_at is not null) as viewed,
         (select count(*)::int from kv_sends s where s.donor_id = d.id and s.status = 'sent') as send_count
       from kv_donors d left join kv_groups g on g.id = d.group_id order by d.id`,
    )
  ).rows;

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Bağışçılar");
  sheet.columns = [
    { header: "Kod", key: "code", width: 10 },
    { header: "Grup Kodu", key: "group", width: 11 },
    { header: "Ad Soyad", key: "name", width: 28 },
    { header: "Telefon", key: "phone", width: 18 },
    { header: "TC Kimlik", key: "tc", width: 14 },
    { header: "Kurban", key: "animal", width: 14 },
    { header: "Adet", key: "qty", width: 7 },
    { header: "Fiyat (TL)", key: "price", width: 14 },
    { header: "Video Gönderildi", key: "sent", width: 17 },
    { header: "Gönderim Tarihi", key: "sentAt", width: 20 },
    { header: "İzlendi", key: "viewed", width: 10 },
    { header: "Not", key: "note", width: 30 },
    { header: "Kayıt Tarihi", key: "created", width: 20 },
  ];
  const fmt = (v: string | null) => (v ? new Date(v).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" }) : "");
  for (const r of rows) {
    sheet.addRow({
      code: r.code, group: r.group_code ?? "", name: r.full_name, phone: r.phone, tc: r.tc_no ?? "", animal: r.animal_type, qty: r.quantity,
      price: Number(r.price_try), sent: r.sent ? "Evet" : "Hayır", sentAt: fmt(r.last_sent_at),
      viewed: r.viewed ? "Evet" : "Hayır", note: r.note ?? "", created: fmt(r.created_at),
    });
  }
  sheet.getRow(1).font = { bold: true };
  sheet.views = [{ state: "frozen", ySplit: 1 }];
  sheet.autoFilter = { from: "A1", to: "M1" };

  const buffer = await workbook.xlsx.writeBuffer();
  const stamp = new Date().toISOString().slice(0, 10);
  return new Response(buffer as ArrayBuffer, {
    headers: {
      "content-type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "content-disposition": `attachment; filename="bagiscilar-${stamp}.xlsx"`,
      "cache-control": "no-store",
    },
  });
}
