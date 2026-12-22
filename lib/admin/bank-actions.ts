"use server";

import { savePage, type PageActionState } from "@/lib/admin/page-actions";
import { getPageAdminRecords } from "@/lib/admin/page-data";
import { requireAdminUser } from "@/lib/admin/data";
import { PANEL_ROUTE_ACCESS } from "@/lib/auth/panel-access";
import { formatIban, isValidTurkishIban, parseEftGuidance } from "@/lib/eft-guidance";

const SLUG = "eft-havale-bilgileri";

/** Banka hesabı formunu "EFT / Havale" sayfasının içeriğine yazar ve yayınlar. */
export async function saveBankAccount(_: PageActionState, formData: FormData): Promise<PageActionState> {
  await requireAdminUser(PANEL_ROUTE_ACCESS.bank);
  const field = (name: string) => String(formData.get(name) || "").replace(/[\r\n]+/g, " ").trim();
  const bankName = field("bankName");
  const accountHolder = field("accountHolder");
  const iban = field("iban");
  if (!bankName || !accountHolder) return { success: false, message: "Banka adı ve hesap sahibi zorunludur." };
  if (!isValidTurkishIban(iban)) return { success: false, message: "IBAN geçersiz. TR ile başlayan 26 karakteri kontrol edin." };

  const record = (await getPageAdminRecords()).find((page) => page.slug === SLUG);
  if (!record) return { success: false, message: "EFT sayfası bulunamadı." };
  const current = parseEftGuidance(record.translations.tr.title, record.translations.tr.content.split(/\r?\n/));
  // İlk hesap formdan gelir; sayfa editöründen eklenen diğer hesaplar korunur.
  const accounts = [{ bankName, accountHolder, iban, currency: "TRY" }, ...current.accounts.slice(1)];
  const content = [
    ...current.description,
    current.phone && `Telefon: ${current.phone}`,
    current.whatsapp && `WhatsApp: ${current.whatsapp}`,
    current.workingHours && `Çalışma Saatleri: ${current.workingHours}`,
    ...accounts.flatMap((account) => [
      `Banka: ${account.bankName}`,
      `Hesap Sahibi: ${account.accountHolder}`,
      `IBAN: ${formatIban(account.iban)}`,
      `Para Birimi: ${account.currency}`,
    ]),
  ].filter(Boolean).join("\n\n");

  const payload = new FormData();
  payload.set("payload", JSON.stringify({
    id: record.id,
    slug: SLUG,
    published: true,
    translations: { ...record.translations, tr: { title: record.translations.tr.title, content } },
  }));
  const result = await savePage({ message: null, success: false }, payload);
  return result.success ? { success: true, message: "IBAN kaydedildi ve ödeme sayfasında yayınlandı." } : result;
}
