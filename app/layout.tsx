import type { Metadata, Viewport } from "next";
import { Noto_Sans_KR } from "next/font/google";
import { Suspense } from "react";
import { SiteHeader } from "../components/site-header";
import "./globals.css";

// 글꼴은 Noto Sans KR 한 종류(굵기로 강약)
const noto = Noto_Sans_KR({ variable: "--font-noto", weight: ["400", "500", "600", "700"], subsets: ["latin"] });

const siteName = "프리웨이트 연구소";
const description = "바벨과 프리 웨이트를 좋아하는 사람들의 운동 커뮤니티 Free Weight Labs";

export const metadata: Metadata = {
  metadataBase: new URL("https://fitness.seesaw.me.kr"),
  title: { default: siteName, template: `%s | ${siteName}` },
  description,
  applicationName: siteName,
  appleWebApp: { capable: true, title: siteName, statusBarStyle: "black" },
  formatDetection: { telephone: false },
  openGraph: { type: "website", siteName, title: siteName, description, locale: "ko_KR" },
};

export const viewport: Viewport = {
  themeColor: "#121212",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${noto.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Suspense fallback={<div className="h-14" />}>
          <SiteHeader />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
