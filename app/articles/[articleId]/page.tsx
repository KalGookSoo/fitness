import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { fetchArticleDetail } from '../../../lib/articles'
import { findCategory } from '../../../lib/categories'
import { formatEventDate } from '../../../lib/format'
import { sanitizeContent } from '../../../lib/sanitize-content'
import { StaticContentEnhancer } from '../../../lib/static-content-enhancer'
import '../../ss-blocks.css'

type PageProps = { params: Promise<{ articleId: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const result = await fetchArticleDetail((await params).articleId).catch(() => null)
  if (!result?.ok) return { title: '글을 볼 수 없습니다', robots: { index: false } }
  return { title: result.detail.article.title ?? '글', description: result.detail.article.plainContent?.slice(0, 120) ?? undefined }
}

async function Article({ params }: PageProps) {
  const result = await fetchArticleDetail((await params).articleId)
  if (!result.ok) {
    if (result.status === 404 || result.status === 400) notFound()
    return (
      <div className="mt-10 rounded-2xl border border-dashed border-black/20 p-10 text-center text-black/60">
        <p>{result.status === 401 || result.status === 403 ? '이 글을 볼 권한이 없어요. 로그인하면 볼 수 있는 글일 수 있어요.' : '글을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.'}</p>
        {result.status === 401 || result.status === 403 ? <Link href={`/sign-in?next=${encodeURIComponent(`/articles/${(await params).articleId}`)}`} className="mt-4 inline-block rounded-full bg-[#171717] px-5 py-2.5 text-sm font-bold text-white">로그인</Link> : null}
      </div>
    )
  }
  const { article, previousArticleId, nextArticleId } = result.detail
  const category = article.categoryId ? await findCategory(article.categoryId).catch(() => null) : null
  const listHref = category ? `/categories/${category.id}` : '/'
  return (
    <article className="mt-6">
      {category ? <Link href={listHref} className="text-xs font-bold uppercase tracking-[0.2em] text-[#9a7300] hover:underline">{category.name}</Link> : null}
      <h1 className="mt-2 text-3xl font-black leading-tight tracking-tight sm:text-4xl">{article.title || '제목 없음'}</h1>
      <p className="mt-3 border-b border-black/10 pb-6 text-sm text-black/50">{[article.maskedAuthor, formatEventDate(article.createdDate)].filter(Boolean).join(' · ')}</p>
      <StaticContentEnhancer className="py-8">
        <div className="static-content ss-content" dangerouslySetInnerHTML={{ __html: sanitizeContent(article.content ?? '') }} />
      </StaticContentEnhancer>
      <nav aria-label="글 이동" className="flex items-center justify-between gap-2 border-t border-black/10 pt-6 text-sm font-bold">
        {previousArticleId ? <Link href={`/articles/${previousArticleId}`} className="rounded-full border border-black/15 px-4 py-2 hover:bg-black/5">← 이전 글</Link> : <span />}
        <Link href={listHref} className="rounded-full bg-[#171717] px-5 py-2 text-white hover:bg-black">목록</Link>
        {nextArticleId ? <Link href={`/articles/${nextArticleId}`} className="rounded-full border border-black/15 px-4 py-2 hover:bg-black/5">다음 글 →</Link> : <span />}
      </nav>
    </article>
  )
}

export default function ArticlePage(props: PageProps) {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10 sm:py-14">
      <Link href="/" className="text-sm font-semibold text-[#9a7300] hover:underline">← 홈</Link>
      <Suspense fallback={<p className="py-16 text-center opacity-60" role="status">불러오는 중입니다.</p>}>
        <Article {...props} />
      </Suspense>
    </main>
  )
}
