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
      <div className="mt-10 border border-dashed border-white/20 p-10 text-center text-paper/60">
        <p>{result.status === 401 || result.status === 403 ? '이 글을 볼 권한이 없어요. 로그인하면 볼 수 있는 글일 수 있어요.' : '글을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.'}</p>
        {result.status === 401 || result.status === 403 ? <Link href={`/sign-in?next=${encodeURIComponent(`/articles/${(await params).articleId}`)}`} className="mt-6 inline-block bg-accent px-5 py-3 font-mono text-xs uppercase tracking-wider text-ink hover:bg-paper">로그인 [+]</Link> : null}
      </div>
    )
  }
  const { article, previousArticleId, nextArticleId } = result.detail
  const category = article.categoryId ? await findCategory(article.categoryId).catch(() => null) : null
  const listHref = category ? `/categories/${category.id}` : '/'
  const qna = category?.type === 'QNA'
  const user = await fetchCurrentUser((await fetchSite()).id).catch(() => null)
  return (
    <article className="mt-8">
      {category ? <Link href={listHref} className="bracket font-mono text-[0.7rem] uppercase tracking-wider text-accent hover:text-paper">{category.name}</Link> : null}
      <h1 className="mt-4 font-display text-[clamp(2.1rem,8vw,3.5rem)] leading-[1.05]">{article.title || '제목 없음'}</h1>
      <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-white/25 pb-6 font-mono text-xs text-paper/50">
        {qna ? (isAnswered(article) ? <span className="bg-accent px-1.5 py-0.5 text-ink">답변 완료</span> : <span className="border border-white/25 px-1.5 py-0.5 text-paper/70">답변 대기</span>) : null}
        <span>{[article.maskedAuthor, formatEventDate(article.createdDate)].filter(Boolean).join(' · ')}</span>
      </p>
      <StaticContentEnhancer className="py-8">
        <div className="static-content ss-content" dangerouslySetInnerHTML={{ __html: sanitizeContent(article.content ?? '') }} />
      </StaticContentEnhancer>
      <ReplySection article={article} qna={qna} signedIn={Boolean(user)} />
      <nav aria-label="글 이동" className="flex items-center justify-between gap-2 border-t border-white/25 pt-6 font-mono text-xs uppercase">
        {previousArticleId ? <Link href={`/articles/${previousArticleId}`} className="border border-white/20 px-4 py-2.5 hover:border-accent hover:text-accent">[←] 이전 글</Link> : <span />}
        <Link href={listHref} className="bg-accent px-5 py-2.5 text-ink hover:bg-paper">목록</Link>
        {nextArticleId ? <Link href={`/articles/${nextArticleId}`} className="border border-white/20 px-4 py-2.5 hover:border-accent hover:text-accent">다음 글 [→]</Link> : <span />}
      </nav>
    </article>
  )
}

export default function ArticlePage(props: PageProps) {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10 sm:py-14">
      <Link href="/" className="font-mono text-xs uppercase tracking-wider text-paper/50 hover:text-accent">[ ← 홈 ]</Link>
      <Suspense fallback={<p className="py-16 text-center opacity-60" role="status">불러오는 중입니다.</p>}>
        <Article {...props} />
      </Suspense>
    </main>
  )
}
