import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { fetchStaticContent } from "../../../lib/static-content";
import { sanitizeContent } from "../../../lib/sanitize-content";
import { StaticContentEnhancer } from "../../../lib/static-content-enhancer";
import "../../ss-blocks.css";

type PageProps = { params: Promise<{ categoryId: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const page = await fetchStaticContent((await params).categoryId);
  if (!page) return { title: "페이지를 찾을 수 없습니다", robots: { index: false } };
  return { title: page.category.name, description: page.category.description ?? undefined };
}

async function StaticContent({ params }: PageProps) {
  const page = await fetchStaticContent((await params).categoryId);
  if (!page) notFound();
  return (
    <>
      <header className="mt-6 border-b border-current/15 pb-8">
        <h1 className="text-3xl font-black tracking-tight sm:text-4xl">{page.category.name}</h1>
        {page.category.description ? <p className="mt-4 leading-7 opacity-70">{page.category.description}</p> : null}
      </header>
      {page.articles.length === 0 ? (
        <p className="py-16 text-center opacity-60">아직 준비 중인 페이지입니다.</p>
      ) : (
        <StaticContentEnhancer>
          {page.articles.map((article) => (
            <section
              key={article.id}
              aria-label={article.title}
              className="static-content ss-content border-b border-current/15 py-8 last:border-b-0"
              dangerouslySetInnerHTML={{ __html: sanitizeContent(article.content ?? "") }}
            />
          ))}
        </StaticContentEnhancer>
      )}
    </>
  );
}

/** 정적 컨텐츠 카테고리: 게시글을 순서대로 이어 붙여 한 페이지로 보여 준다. */
export default function StaticContentPage({ params }: PageProps) {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10 sm:py-14">
      <Link href="/" className="text-sm font-semibold text-[#b88a00] hover:underline">← 프리웨이트 연구소</Link>
      <Suspense fallback={<p className="py-16 text-center opacity-60" role="status">페이지를 불러오는 중입니다.</p>}>
        <StaticContent params={params} />
      </Suspense>
    </main>
  );
}
