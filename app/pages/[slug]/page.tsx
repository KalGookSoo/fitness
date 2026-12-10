import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import "@/components/static-page/static-page.css";
import { StaticPageEnhancer } from "@/components/static-page/static-page-enhancer";
import { fetchStaticPage } from "@/lib/static-page";

// 게시 취소·재게시가 바로 반영되도록 요청마다 조회한다.
export const instant = false;

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const page = await fetchStaticPage((await params).slug);
  if (!page) return { title: "페이지를 찾을 수 없습니다", robots: { index: false } };
  const description = page.metaDescription ?? undefined;
  return {
    title: page.title,
    description,
    alternates: { canonical: `/pages/${page.slug}` },
    openGraph: { type: "website", title: page.title, description, url: `/pages/${page.slug}`, images: page.ogImageUrl ? [page.ogImageUrl] : undefined },
  };
}

/** 콘솔 블록 편집기로 게시한 정적 페이지 */
export default async function StaticPage({ params }: PageProps) {
  const page = await fetchStaticPage((await params).slug);
  if (!page) notFound();
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10 sm:px-8">
      <Link href="/" className="text-sm font-semibold text-foreground/60 hover:text-foreground">프리웨이트 연구소</Link>
      <h1 className="mt-6 mb-8 text-3xl font-bold tracking-tight break-words text-foreground">{page.title}</h1>
      <StaticPageEnhancer className="ss-page ss-page--theme" html={page.html} />
    </main>
  );
}
