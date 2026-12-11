import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { Suspense } from 'react'
import { ArticleForm } from '../../../../components/article-form'
import { MAX_IMAGES, fetchCanCreate } from '../../../../lib/articles'
import { fetchCurrentUser } from '../../../../lib/auth'
import { findCategory, isPostable } from '../../../../lib/categories'
import { fetchSite } from '../../../../lib/site'
import { createArticle } from './actions'

export const metadata: Metadata = { title: '글쓰기', robots: { index: false } }

type PageProps = { params: Promise<{ categoryId: string }> }

async function Write({ params }: PageProps) {
  const { categoryId } = await params
  const category = await findCategory(categoryId)
  if (!category || !isPostable(category)) notFound()
  const user = await fetchCurrentUser((await fetchSite()).id)
  if (!user) redirect(`/sign-in?next=${encodeURIComponent(`/categories/${category.id}/write`)}`)
  const qna = category.type === 'QNA'
  if (!(await fetchCanCreate(category.id))) {
    return <p className="mt-10 border border-dashed border-white/20 p-10 text-center text-paper/55">이 메뉴에는 글을 쓸 수 없어요. 운영진만 쓸 수 있는 메뉴일 수 있어요.</p>
  }
  return (
    <>
      <p className="bracket mt-8 font-mono text-[0.7rem] uppercase tracking-wider text-paper/45">{category.name}</p>
      <h1 className="mt-4 font-display text-[clamp(2.6rem,11vw,4.5rem)] leading-[0.95]">{qna ? <>문의<span className="text-accent">하기</span></> : <>글<span className="text-accent">쓰기</span></>}</h1>
      {qna ? <p className="mt-3 text-sm text-paper/55">문의 글은 나와 운영진만 볼 수 있어요.</p> : null}
      <ArticleForm action={createArticle.bind(null, category.id)} cancelHref={`/categories/${category.id}`} maxImages={MAX_IMAGES} submitLabel={qna ? '문의 남기기' : '올리기'} />
    </>
  )
}

export default function WritePage(props: PageProps) {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10 sm:py-14">
      <Link href="/" className="font-mono text-xs uppercase tracking-wider text-paper/50 hover:text-accent">[ ← 홈 ]</Link>
      <Suspense fallback={<p className="py-16 text-center opacity-60" role="status">불러오는 중입니다.</p>}>
        <Write {...props} />
      </Suspense>
    </main>
  )
}
