import type { Metadata, Viewport } from "next";
import { Anton, Black_Han_Sans, IBM_Plex_Mono, IBM_Plex_Sans_KR } from "next/font/google";
import { Suspense } from "react";
import { SiteHeader } from "../components/site-header";
import "./globals.css";

// 헤드라인: 영문 Anton, 한글 Black Han Sans(굵은 압축형). 본문: IBM Plex Sans KR. 라벨: IBM Plex Mono
const anton = Anton({ variable: "--font-anton", weight: "400", subsets: ["latin"] });
const blackHanSans = Black_Han_Sans({ variable: "--font-black-han-sans", weight: "400", subsets: ["latin"] });
const plexSans = IBM_Plex_Sans_KR({ variable: "--font-body", weight: ["400", "500", "700"], subsets: ["latin"] });
const plexMono = IBM_Plex_Mono({ variable: "--font-plex-mono", weight: ["400", "500"], subsets: ["latin"] });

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
  themeColor: "#0b0b0b",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${anton.variable} ${blackHanSans.variable} ${plexSans.variable} ${plexMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Suspense fallback={<div className="h-16 border-b border-white/10" />}>
          <SiteHeader />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
