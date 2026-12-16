import type { Metadata, Viewport } from "next";
import { Noto_Sans_Thai } from "next/font/google";
import "./globals.css";
import BottomNav from "@/components/BottomNav";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import { getSiteUrl } from "@/lib/site-url";

const notoSansThai = Noto_Sans_Thai({
  variable: "--font-noto-sans-thai",
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "ละคร AI - ซีรีส์ AI แนวตั้ง",
    template: "%s | MOVIES AI",
  },
  description: "เว็บรวมละครสั้น AI และซีรีส์ AI แนวตั้ง ครบทุกตอน ดูฟรี พากย์ไทย คมชัด HD อัปเดตทุกวัน",
  applicationName: "MOVIES AI",
  keywords: ["ละคร AI", "ซีรีส์ AI", "ละครสั้น", "ซีรีส์แนวตั้ง", "ดูฟรี", "พากย์ไทย"],
  openGraph: {
    type: "website",
    locale: "th_TH",
    siteName: "MOVIES AI",
    title: "ละคร AI - ซีรีส์ AI แนวตั้ง",
    description: "เว็บรวมละครสั้น AI และซีรีส์ AI แนวตั้ง ครบทุกตอน ดูฟรี พากย์ไทย คมชัด HD อัปเดตทุกวัน",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "ละคร AI - ซีรีส์ AI แนวตั้ง",
    description: "เว็บรวมละครสั้น AI และซีรีส์ AI แนวตั้ง ครบทุกตอน ดูฟรี พากย์ไทย",
  },
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    google: Array.from(new Set([
      "2aw9YTOL8m6f6hakm8qqdfSDG3NtpX_1ve0CvkCljn4",
      process.env.GOOGLE_SITE_VERIFICATION?.trim() || "",
    ].filter(Boolean))),
  },
  appleWebApp: {
    capable: true,
    title: "MOVIES AI",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  themeColor: "#0b0b0d",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="th"
      className={`${notoSansThai.variable} font-sans h-full antialiased`}
    >
      <head>
        <link rel="manifest" href="/manifest.json" />
        <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
      </head>
      <body className="min-h-full flex flex-col bg-[#0a0a0b] text-white font-sans pb-[calc(72px+env(safe-area-inset-bottom))] md:pb-0">
        {children}
        <BottomNav />
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
