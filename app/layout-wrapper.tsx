"use client";

import { usePathname } from "next/navigation";

import { Analytics } from "@/components/analytics";
import Footer from "@/components/layout/Footer";
import CartDrawer from "@/components/layout/cart-drawer";
import Header from "@/components/layout/Header";
import MobileBottomNav from "@/components/layout/MobileBottomNav";
import { CartProvider } from "@/lib/cart-context";
import { CurrencyProvider } from "@/lib/currency-context";
import { LanguageProvider, type TextOverrides } from "@/lib/language-context";

function isStandaloneRoute(pathname: string) {
  return pathname.startsWith("/panel") || pathname.startsWith("/operasyon") || pathname.startsWith("/admin");
}

export default function LayoutWrapper({
  children,
  textOverrides,
}: {
  children: React.ReactNode;
  textOverrides?: TextOverrides;
}) {
  const pathname = usePathname();
  const standalone = isStandaloneRoute(pathname);

  return (
    <LanguageProvider overrides={textOverrides}>
      <CartProvider>
        <CurrencyProvider>
          {!standalone ? <Header /> : null}
          <main className={standalone ? "min-h-screen" : "pb-24 md:pb-0"}>{children}</main>
          {!standalone ? <Footer /> : null}
          {!standalone ? <MobileBottomNav /> : null}
          {!standalone ? <CartDrawer /> : null}
          {!standalone && !pathname.startsWith("/yonetim") ? <Analytics /> : null}
        </CurrencyProvider>
      </CartProvider>
    </LanguageProvider>
  );
}
