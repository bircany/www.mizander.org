"use client";

import Link from "next/link";
import Script from "next/script";
import { useState, useSyncExternalStore } from "react";

import { useLanguage } from "@/lib/language-context";

const KEY = "mizan-cookie-consent";
const CHANGE = "mizan-cookie-consent-change";
type Consent = "accepted" | "rejected" | "unset";

const TEXT = {
  tr: { body: "Siteyi iyileştirmek için, yalnızca onay verirseniz Google Analytics çerezlerini kullanıyoruz.", policy: "Çerez Politikası", accept: "Kabul et", reject: "Reddet", label: "Çerez onayı", manage: "Çerez tercihleri" },
  en: { body: "We use Google Analytics cookies to improve the site, only if you accept.", policy: "Cookie Policy", accept: "Accept", reject: "Reject", label: "Cookie consent", manage: "Cookie preferences" },
  ar: { body: "نستخدم ملفات تعريف الارتباط الخاصة بـ Google Analytics لتحسين الموقع، فقط إذا وافقت.", policy: "سياسة ملفات تعريف الارتباط", accept: "موافقة", reject: "رفض", label: "الموافقة على ملفات تعريف الارتباط", manage: "تفضيلات ملفات تعريف الارتباط" },
};

/** Depolama kapalıysa (gizli mod vb.) seçim yalnızca bu sayfa ömrünce tutulur. */
let memory: Consent = "unset";

function readConsent(): Consent {
  try {
    const value = localStorage.getItem(KEY);
    if (value === "accepted" || value === "rejected") return value;
  } catch {}
  return memory;
}

function writeConsent(value: Consent) {
  memory = value;
  try {
    if (value === "unset") localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, value);
  } catch {}
  window.dispatchEvent(new Event(CHANGE));
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function removeAnalyticsCookies() {
  const root = location.hostname.split(".").slice(-2).join(".");
  for (const name of document.cookie.split(";").map((item) => item.split("=")[0].trim())) {
    if (!name.startsWith("_ga")) continue;
    for (const domain of ["", `; domain=.${root}`]) document.cookie = `${name}=; path=/; max-age=0${domain}`;
  }
}

/** Google Analytics 4: yalnızca ziyaretçi onay verirse yüklenir. */
export function Analytics() {
  const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() || (process.env.NODE_ENV === "production" ? "G-L2SB8HQPW6" : undefined);
  const { locale } = useLanguage();
  const consent = useSyncExternalStore<Consent | null>(subscribe, readConsent, () => null);
  const [wasAccepted, setWasAccepted] = useState(false);
  if (consent === "accepted" && !wasAccepted) setWasAccepted(true);

  const text = TEXT[locale];

  function reject() {
    writeConsent("rejected");
    removeAnalyticsCookies();
    // Ölçüm bu sayfada yüklendiyse tamamen durması için sayfayı yenile.
    if (wasAccepted) location.reload();
  }

  return (
    <>
      {consent === "accepted" && measurementId ? (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`} strategy="afterInteractive" />
          <Script id="ga4-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${measurementId}');`}
          </Script>
        </>
      ) : null}
      {consent === "unset" ? (
        <div aria-label={text.label} className="fixed inset-x-3 bottom-24 z-[110] mx-auto max-w-2xl rounded-2xl border border-gray-200 bg-white p-4 shadow-2xl md:bottom-4" role="region">
          <p className="text-sm text-gray-700">
            {text.body} <Link className="font-semibold text-primary underline" href="/cerez-politikasi">{text.policy}</Link>
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button className="rounded-xl border border-primary px-4 py-2.5 text-sm font-semibold text-primary" onClick={reject} type="button">{text.reject}</button>
            <button className="rounded-xl border border-primary bg-primary px-4 py-2.5 text-sm font-semibold text-white" onClick={() => writeConsent("accepted")} type="button">{text.accept}</button>
          </div>
        </div>
      ) : null}
    </>
  );
}

export function CookiePreferencesButton() {
  const { locale } = useLanguage();
  return (
    <button className="transition-colors duration-200 hover:text-primary" onClick={() => writeConsent("unset")} type="button">
      {TEXT[locale].manage}
    </button>
  );
}
