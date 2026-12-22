"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";

/** Google Analytics 4. Yalnızca ölçüm kimliği verildiğinde ve panel dışı sayfalarda yüklenir. */
export function Analytics() {
  const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() || (process.env.NODE_ENV === "production" ? "G-L2SB8HQPW6" : undefined);
  const pathname = usePathname() || "";
  if (!measurementId || !/^G-[A-Z0-9]{4,20}$/.test(measurementId)) return null;
  if (pathname.startsWith("/panel") || pathname.startsWith("/yonetim")) return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`} strategy="afterInteractive" />
      <Script id="ga4-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${measurementId}',{anonymize_ip:true});`}
      </Script>
    </>
  );
}
