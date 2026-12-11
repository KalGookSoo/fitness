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
    return <p className="inset mt-6 rounded-2xl px-6 py-10 text-center text-sm text-muted">이 메뉴에는 글을 쓸 수 없어요. 운영진만 쓸 수 있는 메뉴일 수 있어요.</p>
  }
  return (
    <>
      <p className="mt-4 text-sm text-muted">{category.name}</p>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight">{qna ? '문의하기' : '글쓰기'}</h1>
      {qna ? <p className="mt-1 text-xs text-faint">문의 글은 나와 운영진만 볼 수 있어요.</p> : null}
      <ArticleForm action={createArticle.bind(null, category.id)} cancelHref={`/categories/${category.id}`} maxImages={MAX_IMAGES} submitLabel={qna ? '문의 남기기' : '올리기'} />
    </>
  )
}

export default function WritePage(props: PageProps) {
  return (
    <main className="page-narrow flex-1 pb-16 pt-6 md:pt-10">
      <Link href="/" className="inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-paper">← 홈</Link>
      <Suspense fallback={<p className="py-16 text-center text-sm text-muted" role="status">불러오는 중입니다.</p>}>
        <Write {...props} />
      </Suspense>
    </main>
  )
}
