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
              dangerouslySetInnerHTML={{ __html: sanitizeContent(article.content ?? '') }}
            />
          ))}
        </StaticContentEnhancer>
      )}
    </>
  )
}
