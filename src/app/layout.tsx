import type { Metadata, Viewport } from "next";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Դավիթ Ավագյան — ստոմատոլոգ | Առցանց հերթագրում",
  description: "Ստոմատոլոգ Դավիթ Ավագյան․ ծառայություններ և գներ, առցանց հերթագրում ազատ օրերին և ժամերին, հայտարարություններ և հիվանդների կարծիքներ։",
  openGraph: { title: "Դավիթ Ավագյան — ստոմատոլոգ", description: "Առցանց հերթագրում ստոմատոլոգի մոտ", images: ["/doctor.jpg"], locale: "hy_AM", type: "website" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0b0d10" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hy">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Armenian:wght@400;500;700;800&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
