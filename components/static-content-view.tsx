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
      <header className="mt-4 border-b border-line pb-6">
        <h1 className="text-2xl font-semibold tracking-tight">{page.category.name}</h1>
        {page.category.description ? <p className="mt-1 text-sm text-muted">{page.category.description}</p> : null}
      </header>
      {page.articles.length === 0 ? (
        <p className="inset mt-6 rounded-2xl px-6 py-10 text-center text-sm text-muted">아직 준비 중인 페이지입니다.</p>
      ) : (
        <StaticContentEnhancer>
          {page.articles.map((article) => (
            <section
              key={article.id}
              aria-label={article.title}
              className="static-content ss-content border-b border-line py-8 last:border-b-0"
              dangerouslySetInnerHTML={{ __html: sanitizeContent(article.content ?? '') }}
            />
          ))}
        </StaticContentEnhancer>
      )}
    </>
  )
}
