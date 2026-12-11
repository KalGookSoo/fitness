import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { BoardView } from '../../../components/board-view'
import { StaticContentView } from '../../../components/static-content-view'
import { fetchCurrentUser } from '../../../lib/auth'
import { findCategory, isPostable } from '../../../lib/categories'
import { fetchSite } from '../../../lib/site'
import '../../ss-blocks.css'
import '../../ss-theme.css'

type PageProps = { params: Promise<{ categoryId: string }>; searchParams: Promise<{ page?: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const category = await findCategory((await params).categoryId).catch(() => null)
  if (!category) return { title: '페이지를 찾을 수 없습니다', robots: { index: false } }
  return { title: category.name, description: category.description ?? undefined, alternates: { canonical: `/categories/${category.id}` } }
}

async function CategoryContent({ params, searchParams }: PageProps) {
  const { categoryId } = await params
  const category = await findCategory(categoryId)
  if (!category) notFound()
  if (category.type === 'STATIC_CONTENT') return <StaticContentView categoryId={category.id} />
  if (isPostable(category)) {
    const page = Math.max(0, (Number.parseInt((await searchParams).page ?? '1', 10) || 1) - 1)
    const user = await fetchCurrentUser((await fetchSite()).id)
    return <BoardView category={category} page={page} signedIn={Boolean(user)} />
  }
  return (
    <header className="mt-8 pb-8">
      <h1 className="font-display text-[clamp(2.6rem,11vw,4.5rem)] leading-[0.95]">{category.name}</h1>
      <p className="mt-8 border border-dashed border-white/20 p-10 text-center text-paper/55">이 메뉴는 준비 중이에요. 조금만 기다려 주세요.</p>
    </header>
  )
}

export default function CategoryPage(props: PageProps) {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10 sm:py-14">
      <Link href="/" className="font-mono text-xs uppercase tracking-wider text-paper/50 hover:text-accent">[ ← 홈 ]</Link>
      <Suspense fallback={<p className="py-16 text-center opacity-60" role="status">불러오는 중입니다.</p>}>
        <CategoryContent {...props} />
      </Suspense>
    </main>
  )
}
