/** YEREL TEST: örnek bağışçı ve grup ekler. Kullanım: npm run local:seed-kv */
import pg from "pg";

const url = process.env.PAYLOAD_DATABASE_URI || "postgresql://postgres@127.0.0.1:55440/mizan_acceptance_local";
if (!/@(127\.0\.0\.1|localhost)[:/]/.test(url)) throw new Error("Yalnız yerel veritabanında çalışır.");
const db = new pg.Client({ connectionString: url });
await db.connect();
const names = ["Ahmet Yılmaz", "Mehmet Kaya", "Ayşe Demir", "Fatma Çelik", "Mustafa Şahin", "Zeynep Arslan", "Hasan Koç", "Emine Aydın", "İbrahim Öztürk", "Hatice Yıldız", "Ali Polat", "Hüseyin Korkmaz", "Elif Aksoy", "Yusuf Güneş", "Merve Tekin", "Ömer Kılıç"];
async function donor(name: string, i: number, animal: string, groupId: string | null, price: number) {
  const phone = `+90555${String(1000000 + i * 1111).slice(0, 7)}`;
  await db.query(
    `insert into kv_donors (code, full_name, phone, animal_type, quantity, price_try, group_id, created_by)
     values ('K-' || lpad(nextval('kv_donor_code_seq')::text, 4, '0'), $1, $2, $3, 1, $4, $5, 'mock')`,
    [`[ÖRNEK] ${name}`, phone, animal, price, groupId],
  );
}
let n = 0;
for (const size of [7, 4]) {
  const g = (await db.query("insert into kv_groups (code, created_by) values ('G-' || lpad(nextval('kv_group_code_seq')::text, 4, '0'), 'mock') returning id::text")).rows[0];
  for (let k = 0; k < size; k++) await donor(names[n % names.length], n++, "Büyükbaş", g.id, 15000);
}
for (; n < 14; n++) await donor(names[n % names.length], n, n % 2 ? "Koç" : "Küçükbaş", null, 7500);
await db.end();
console.log("Örnek veri eklendi: 2 grup (7 + 4 hissedar) ve 3 tek kişilik bağışçı.");
