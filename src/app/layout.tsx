import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const arm = localFont({
  src: [
    { path: "./fonts/arm-400.woff2", weight: "400" },
    { path: "./fonts/arm-700.woff2", weight: "700" },
    { path: "./fonts/arm-800.woff2", weight: "800" },
  ],
  variable: "--f-arm",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});
const lat = localFont({
  src: [
    { path: "./fonts/lat-400.woff2", weight: "400" },
    { path: "./fonts/lat-700.woff2", weight: "700" },
    { path: "./fonts/lat-800.woff2", weight: "800" },
  ],
  variable: "--f-lat",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Դավիթ Ավագյան — ստոմատոլոգ | Առցանց հերթագրում",
  description: "Ստոմատոլոգ Դավիթ Ավագյան․ ծառայություններ և գներ, առցանց հերթագրում ազատ օրերին և ժամերին, հայտարարություններ և հիվանդների կարծիքներ։",
  openGraph: { title: "Դավիթ Ավագյան — ստոմատոլոգ", description: "Առցանց հերթագրում ստոմատոլոգի մոտ", images: ["/doctor.jpg"], locale: "hy_AM", type: "website" },
  alternates: { canonical: "/" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0b0d10" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hy" className={`${arm.variable} ${lat.variable}`}>
      <body>{children}</body>
    </html>
  );
}
