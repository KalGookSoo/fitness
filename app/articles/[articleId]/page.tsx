import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { ReplySection } from '../../../components/reply-section'
import { fetchArticleDetail } from '../../../lib/articles'
import { fetchCurrentUser } from '../../../lib/auth'
import { findCategory } from '../../../lib/categories'
import { formatEventDate } from '../../../lib/format'
import { isAnswered } from '../../../lib/replies'
import { sanitizeContent } from '../../../lib/sanitize-content'
import { fetchSite } from '../../../lib/site'
import { StaticContentEnhancer } from '../../../lib/static-content-enhancer'
import '../../ss-blocks.css'
import '../../ss-theme.css'

type PageProps = { params: Promise<{ articleId: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const result = await fetchArticleDetail((await params).articleId).catch(() => null)
  if (!result?.ok) return { title: '글을 볼 수 없습니다', robots: { index: false } }
  return { title: result.detail.article.title ?? '글', description: result.detail.article.plainContent?.slice(0, 120) ?? undefined, alternates: { canonical: `/articles/${encodeURIComponent(result.detail.article.id)}` } }
}

async function Article({ params }: PageProps) {
  const result = await fetchArticleDetail((await params).articleId)
  if (!result.ok) {
    if (result.status === 404 || result.status === 400) notFound()
    return (
      <div className="inset mt-6 flex flex-col items-center rounded-2xl px-6 py-10 text-center text-sm text-muted">
        <p>{result.status === 401 || result.status === 403 ? '이 글을 볼 권한이 없어요. 로그인하면 볼 수 있는 글일 수 있어요.' : '글을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.'}</p>
        {result.status === 401 || result.status === 403 ? <Link href={`/sign-in?next=${encodeURIComponent(`/articles/${(await params).articleId}`)}`} className="btn-primary mt-5">로그인</Link> : null}
      </div>
    )
  }
  const { article, previousArticleId, nextArticleId } = result.detail
  const category = article.categoryId ? await findCategory(article.categoryId).catch(() => null) : null
  const listHref = category ? `/categories/${category.id}` : '/'
  const qna = category?.type === 'QNA'
  const user = await fetchCurrentUser((await fetchSite()).id).catch(() => null)
  return (
    <article className="mt-4">
      {category ? <Link href={listHref} className="chip-muted hover:text-paper">{category.name}</Link> : null}
      <h1 className="mt-3 text-2xl font-semibold leading-snug tracking-tight">{article.title || '제목 없음'}</h1>
      <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 border-b border-line pb-6 text-xs text-faint">
        {qna ? (isAnswered(article) ? <span className="chip">답변 완료</span> : <span className="chip-muted">답변 대기</span>) : null}
        <span>{[article.maskedAuthor, formatEventDate(article.createdDate)].filter(Boolean).join(' · ')}</span>
      </p>
      <StaticContentEnhancer className="py-6">
        <div className="static-content ss-content" dangerouslySetInnerHTML={{ __html: sanitizeContent(article.content ?? '') }} />
      </StaticContentEnhancer>
      <ReplySection article={article} qna={qna} signedIn={Boolean(user)} />
      <nav aria-label="글 이동" className="grid grid-cols-3 gap-2 border-t border-line pt-6">
        {previousArticleId ? <Link href={`/articles/${previousArticleId}`} className="btn-secondary btn-sm">이전 글</Link> : <span />}
        <Link href={listHref} className="btn-secondary btn-sm">목록</Link>
        {nextArticleId ? <Link href={`/articles/${nextArticleId}`} className="btn-secondary btn-sm">다음 글</Link> : <span />}
      </nav>
    </article>
  )
}

export default function ArticlePage(props: PageProps) {
  return (
    <main className="page-narrow flex-1 pb-16 pt-6 md:pt-10">
      <Link href="/" className="inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-paper">← 홈</Link>
      <Suspense fallback={<p className="py-16 text-center text-sm text-muted" role="status">불러오는 중입니다.</p>}>
        <Article {...props} />
      </Suspense>
    </main>
  )
}
