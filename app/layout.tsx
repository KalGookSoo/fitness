import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import { SiteHeader } from "../components/site-header";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteName = "프리웨이트 연구소";
const description = "바벨과 프리 웨이트를 좋아하는 사람들의 운동 커뮤니티 Free Weight Labs";

export const metadata: Metadata = {
  metadataBase: new URL("https://fitness.seesaw.me.kr"),
  title: { default: siteName, template: `%s | ${siteName}` },
  description,
  applicationName: siteName,
  appleWebApp: { capable: true, title: siteName, statusBarStyle: "default" },
  formatDetection: { telephone: false },
  openGraph: { type: "website", siteName, title: siteName, description, locale: "ko_KR" },
};

export const viewport: Viewport = {
  themeColor: "#f2b705",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Suspense fallback={<div className="h-16 border-b border-black/10" />}>
          <SiteHeader />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
