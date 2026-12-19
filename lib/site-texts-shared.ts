export function flattenMessages(source: unknown, prefix = "", out: Record<string, string> = {}) {
  for (const [key, value] of Object.entries(source as Record<string, unknown>)) {
    if (value && typeof value === "object") flattenMessages(value, `${prefix}${key}.`, out);
    else out[`${prefix}${key}`] = String(value);
  }
  return out;
}

export const SITE_TEXT_SECTIONS: Record<string, string> = {
  home: "Anasayfa",
  about: "Hakkımızda",
  qurbani: "Kurban sayfası",
  contact: "İletişim sayfası",
  news: "Haberler",
  donate: "Bağış sayfası",
  checkout: "Ödeme sayfası",
  childDonation: "Yetim bağışı",
  footer: "Sayfa altı (footer)",
  navigation: "Üst menü",
  common: "Genel kelimeler",
};
