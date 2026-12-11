import { notFound } from 'next/navigation'
import { fetchStaticContent } from '../lib/static-content'
import { sanitizeContent } from '../lib/sanitize-content'
import { StaticContentEnhancer } from '../lib/static-content-enhancer'

/** 정적 컨텐츠 카테고리: 게시글을 순서대로 이어 붙여 한 페이지로 보여 준다. */
export async function StaticContentView({ categoryId }: { categoryId: string }) {
  const page = await fetchStaticContent(categoryId)
  if (!page) notFound()
  return (
    <>
      <header className="mt-8 border-b border-white/25 pb-8">
        <p className="bracket font-mono text-[0.7rem] uppercase tracking-wider text-paper/45">Free Weight Labs</p>
        <h1 className="mt-4 font-display text-[clamp(2.6rem,11vw,4.5rem)] leading-[0.95]">{page.category.name}</h1>
        {page.category.description ? <p className="mt-4 max-w-xl leading-7 text-paper/60">{page.category.description}</p> : null}
      </header>
      {page.articles.length === 0 ? (
        <p className="py-16 text-center opacity-60">아직 준비 중인 페이지입니다.</p>
      ) : (
        <StaticContentEnhancer>
          {page.articles.map((article) => (
            <section
              key={article.id}
              aria-label={article.title}
              className="static-content ss-content border-b border-white/10 py-8 last:border-b-0"
              dangerouslySetInnerHTML={{ __html: sanitizeContent(article.content ?? '') }}
            />
          ))}
        </StaticContentEnhancer>
      )}
    </>
  )
}
