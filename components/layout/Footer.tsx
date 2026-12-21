import Link from "next/link";
import Image from "next/image";
import { SUPPORT_PHONE_DISPLAY, SUPPORT_PHONE_E164 } from "@/lib/contact";
import { useLanguage } from "@/lib/language-context";

const footerLinks = {
  hizli: [
    { href: "/hakkimizda", label: "Hakkımızda" },
    { href: "/talebe-ol", label: "Talebe Ol" },
    { href: "/bagis", label: "Bağış ve Destek" },
    { href: "/iletisim", label: "İletişim" },
  ],
  yasal: [
    { href: "/kvkk-aydinlatma-metni", label: "KVKK Aydınlatma Metni" },
    { href: "/gizlilik-politikasi", label: "Gizlilik Politikası" },
    { href: "/cerez-politikasi", label: "Çerez Politikası" },
    { href: "/kullanim-kosullari", label: "Kullanım Koşulları" },
    { href: "/bagis-ve-destek-sartlari", label: "Bağış ve Destek Şartları" },
    { href: "/mesafeli-satis-sozlesmesi", label: "Mesafeli Satış Sözleşmesi" },
    { href: "/iade-ve-iptal-politikasi", label: "İade ve İptal Politikası" },
  ],
};

const socialLinks = [
  {
    href: "https://www.instagram.com/mizandernegi/",
    label: "Instagram",
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 448 512" fill="currentColor">
        <path d="M224.1 141c-63.6 0-114.9 51.3-114.9 114.9s51.3 114.9 114.9 114.9S339 319.5 339 255.9 287.7 141 224.1 141zm0 189.6c-41.1 0-74.7-33.5-74.7-74.7s33.5-74.7 74.7-74.7 74.7 33.5 74.7 74.7-33.6 74.7-74.7 74.7zm146.4-194.3c0 14.9-12 26.8-26.8 26.8-14.9 0-26.8-12-26.8-26.8s12-26.8 26.8-26.8 26.8 12 26.8 26.8zm76.1 27.2c-1.7-35.9-9.9-67.7-36.2-93.9-26.2-26.2-58-34.4-93.9-36.2-37-2.1-147.9-2.1-184.9 0-35.8 1.7-67.6 9.9-93.9 36.1s-34.4 58-36.2 93.9c-2.1 37-2.1 147.9 0 184.9 1.7 35.9 9.9 67.7 36.2 93.9s58 34.4 93.9 36.2c37 2.1 147.9 2.1 184.9 0 35.9-1.7 67.7-9.9 93.9-36.2 26.2-26.2 34.4-58 36.2-93.9 2.1-37 2.1-147.8 0-184.8zM398.8 388c-7.8 19.6-22.9 34.7-42.6 42.6-29.5 11.7-99.5 9-132.1 9s-102.7 2.6-132.1-9c-19.6-7.8-34.7-22.9-42.6-42.6-11.7-29.5-9-99.5-9-132.1s-2.6-102.7 9-132.1c7.8-19.6 22.9-34.7 42.6-42.6 29.5-11.7 99.5-9 132.1-9s102.7-2.6 132.1 9c19.6 7.8 34.7 22.9 42.6 42.6 11.7 29.5 9 99.5 9 132.1s2.7 102.7-9 132.1z" />
      </svg>
    ),
  },
  {
    href: "https://www.youtube.com/@MizanMektebiHamzaALG%C3%9CLHoca",
    label: "YouTube",
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 576 512" fill="currentColor">
        <path d="M549.655 124.083c-6.281-23.65-24.787-42.276-48.284-48.597C458.781 64 288 64 288 64S117.22 64 74.629 75.486c-23.497 6.322-42.003 24.947-48.284 48.597-11.412 42.867-11.412 132.305-11.412 132.305s0 89.438 11.412 132.305c6.281 23.65 24.787 41.5 48.284 47.821C117.22 448 288 448 288 448s170.78 0 213.371-11.486c23.497-6.321 42.003-24.171 48.284-47.821 11.412-42.867 11.412-132.305 11.412-132.305s0-89.438-11.412-132.305zm-317.51 213.508V175.185l142.739 81.205-142.739 81.201z" />
      </svg>
    ),
  },
];

export default function Footer() {
  const { t } = useLanguage();
  const quickLinks = footerLinks.hizli.map((link, index) => ({ ...link, label: t(`footer.quickLinks.${index}`) }));
  const legalLinks = footerLinks.yasal.map((link, index) => ({ ...link, label: t(`footer.legalLinks.${index}`) }));
  const [addressLineOne, addressLineTwo] = t("footer.address").split("|");
  return (
    <footer className="border-t border-gray-100 bg-white text-gray-700">
      <div className="mx-auto max-w-7xl space-y-12 px-4 py-16 sm:px-6 lg:space-y-16 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-14">
          <div className="lg:pr-12">
            <div className="flex items-center gap-3">
              <Image
                src="/mizan-logo.png"
                alt={t("footer.organization")}
                width={64}
                height={64}
                className="h-16 w-16 rounded-full border border-gray-100 bg-white p-1.5 shadow-sm"
              />
              <div>
                <p className="text-headline-md font-bold text-primary">{t("footer.organization")}</p>
                <p className="text-[13px] tracking-wide text-gray-500">{t("footer.motto")}</p>
              </div>
            </div>
            <p className="mt-5 mb-8 text-base leading-relaxed text-gray-600">
              {t("footer.description")}
            </p>
            <div className="flex gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex size-10 items-center justify-center rounded-full border border-gray-200 text-gray-600 transition-all duration-200 hover:border-primary/30 hover:text-primary"
                  aria-label={social.label}
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="mb-5 text-base font-semibold text-gray-900">
              {t("footer.quickTitle")}
            </h4>
            <div className="mb-5 h-[2px] w-12 rounded-full bg-primary/30" />
            <ul className="space-y-3 text-base text-gray-600">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    className="transition-colors duration-200 hover:text-primary"
                    href={link.href}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-5 text-base font-semibold text-gray-900">
              {t("footer.legalTitle")}
            </h4>
            <div className="mb-5 h-[2px] w-12 rounded-full bg-primary/30" />
            <ul className="space-y-3 text-base text-gray-600">
              {legalLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    className="transition-colors duration-200 hover:text-primary"
                    href={link.href}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-5 text-base font-semibold text-gray-900">
              {t("common.contact")}
            </h4>
            <div className="mb-5 h-[2px] w-12 rounded-full bg-primary/30" />
            <div className="space-y-5 text-base text-gray-600">
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined mt-0.5 text-[20px] text-primary/70">
                  location_on
                </span>
                <p>
                  {addressLineOne}
                  <br />
                  {addressLineTwo}
                </p>
              </div>
<div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[20px] text-primary/70">
                  mail
                </span>
                <a
                  href="mailto:info@mizander.org"
                  className="transition-colors duration-200 hover:text-primary"
                >
                  info@mizander.org
                </a>
              </div>
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[20px] text-primary/70">
                  mail
                </span>
                <a
                  href="mailto:bagis@mizander.org"
                  className="transition-colors duration-200 hover:text-primary"
                >
                  bagis@mizander.org
                </a>
              </div>
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[20px] text-primary/70">
                  phone_in_talk
                </span>
                <a
                  href={`tel:${SUPPORT_PHONE_E164}`}
                  className="transition-colors duration-200 hover:text-primary"
                >
                  {SUPPORT_PHONE_DISPLAY}
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-100 pt-6 lg:flex-row">
          <p className="text-[13px] text-gray-500">
            {t("footer.copyright")}
          </p>
          <p className="text-[13px] text-gray-400">
            {t("footer.organization")}
          </p>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t border-gray-100 pt-6 sm:flex-row">
          <div className="flex flex-col items-center gap-1.5 sm:items-start">
            <div className="flex items-center gap-2 text-[13px] font-semibold text-gray-700">
              <svg
                aria-hidden="true"
                className="size-4 text-emerald-600"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M12 1 3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4Zm-1.06 15.5-3.54-3.54 1.41-1.41 2.13 2.12 4.79-4.79 1.41 1.42-6.2 6.2Z" />
              </svg>
              {t("footer.ssl")}
            </div>
            <p className="text-[12px] text-gray-500">
              {t("footer.securePayment")}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex h-8 items-center rounded-md border border-gray-200 bg-white px-3">
              <Image
                src="/images/payments/visa.svg"
                alt="Visa"
                width={120}
                height={39}
                className="h-4 w-auto object-contain"
              />
            </span>
            <span className="inline-flex h-8 items-center rounded-md border border-gray-200 bg-white px-2.5">
              <Image
                src="/images/payments/mastercard.svg"
                alt="Mastercard"
                width={120}
                height={34}
                className="h-5 w-auto object-contain"
              />
            </span>
            <span className="inline-flex h-8 items-center rounded-md border border-gray-200 bg-white px-2.5">
              <Image
                src="/images/payments/iyzico-ile-ode.svg"
                alt={t("footer.iyzicoAlt")}
                width={144}
                height={36}
                className="h-5 w-auto object-contain"
              />
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
