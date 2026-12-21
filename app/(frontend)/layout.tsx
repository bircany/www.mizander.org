/* eslint-disable @next/next/no-page-custom-font */

import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "../globals.css";
import LayoutWrapper from "../layout-wrapper";
import { withSeo } from "@/lib/seo";
import { getSiteTextOverrides } from "@/lib/site-texts";

const inter = Inter({ subsets: ["latin", "latin-ext"] });

const baseMetadata: Metadata = {
  title: "Mizan Derneği | İyilikte Mizan",
  description:
    "Elbistan merkezli Mizan İnsani Yardım Derneği - Dünyanın dört bir yanındaki mazlumlara denge ve umut olmak için yola çıktık.",
  icons: {
    icon: "/icon.png",
    apple: "/icon.png",
  },
  openGraph: {
    title: "Mizan Derneği | İyilikte Mizan",
    description:
      "Elbistan merkezli Mizan İnsani Yardım Derneği - Dünyanın dört bir yanındaki mazlumlara denge ve umut olmak için yola çıktık.",
    type: "website",
    locale: "tr_TR",
    siteName: "Mizan Derneği",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  return withSeo("/", baseMetadata);
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const textOverrides = await getSiteTextOverrides();
  return (
    <html lang="tr" className="light" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
        <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4090491647290637"
     crossOrigin="anonymous"></script>
      </head>
      <body className={`${inter.className} overflow-x-hidden`} suppressHydrationWarning>
        <LayoutWrapper textOverrides={textOverrides}>{children}</LayoutWrapper>
      </body>
    </html>
  );
}

