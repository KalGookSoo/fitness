import Link from 'next/link'
import { fetchArticlePage, fetchCanCreate } from '../lib/articles'
import { formatShortDate } from '../lib/format'
import type { Category } from '../lib/site'

function pageHref(categoryId: string, page: number) {
  return page > 0 ? `/categories/${categoryId}?page=${page + 1}` : `/categories/${categoryId}`
}

/** 게시판·문의 카테고리의 글 목록과 글쓰기 버튼 */
export async function BoardView({ category, page, signedIn }: { category: Category; page: number; signedIn: boolean }) {
  const [result, canCreate] = await Promise.all([
    fetchArticlePage(category.id, category.type, page).catch(() => null),
    signedIn ? fetchCanCreate(category.id) : Promise.resolve(false),
  ])
  const writeHref = `/categories/${category.id}/write`
  const qna = category.type === 'QNA'
  return (
    <>
      <header className="mt-6 flex flex-wrap items-end justify-between gap-4 border-b-2 border-[#171717] pb-6">
        <div>
          <h1 className="text-3xl font-black tracking-tight sm:text-4xl">{category.name}</h1>
          {category.description ? <p className="mt-3 leading-7 text-black/60">{category.description}</p> : null}
          {qna ? <p className="mt-3 text-sm text-black/55">문의 글은 작성자 본인과 운영진만 볼 수 있어요.</p> : null}
        </div>
        {canCreate ? (
          <Link href={writeHref} className="rounded-full bg-[#f2b705] px-5 py-2.5 text-sm font-black hover:bg-[#ffc81a]">{qna ? '문의하기' : '글쓰기'}</Link>
        ) : !signedIn ? (
          <Link href={`/sign-in?next=${encodeURIComponent(writeHref)}`} className="rounded-full border border-black/20 px-5 py-2.5 text-sm font-bold hover:bg-black/5">로그인하고 {qna ? '문의하기' : '글쓰기'}</Link>
        ) : null}
      </header>

      {!result ? (
        <p className="py-16 text-center text-black/55">글 목록을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</p>
      ) : result.content.length === 0 ? (
        <p className="py-16 text-center text-black/55">{qna && !signedIn ? '로그인하면 내가 남긴 문의를 볼 수 있어요.' : '아직 글이 없어요. 첫 글을 남겨 보세요.'}</p>
      ) : (
        <ul className="divide-y divide-black/10">
          {result.content.map((article) => (
            <li key={article.id}>
              <Link href={`/articles/${article.id}`} className="flex flex-col gap-1 py-4 hover:text-[#9a7300] sm:flex-row sm:items-baseline sm:gap-4">
                <span className="min-w-0 flex-1 truncate text-base font-bold">{article.fixed ? <span className="mr-2 rounded bg-[#171717] px-1.5 py-0.5 text-[0.65rem] text-white">공지</span> : null}{article.title || '제목 없음'}</span>
                <span className="shrink-0 text-xs text-black/45">{[article.maskedAuthor, formatShortDate(article.createdDate)].filter(Boolean).join(' · ')}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {result && result.page.totalPages > 1 ? (
        <nav aria-label="페이지" className="mt-8 flex items-center justify-center gap-2 text-sm font-bold">
          {page > 0 ? <Link href={pageHref(category.id, page - 1)} className="rounded-full border border-black/15 px-4 py-2 hover:bg-black/5">이전</Link> : null}
          <span className="px-3 text-black/55">{page + 1} / {result.page.totalPages}</span>
          {page + 1 < result.page.totalPages ? <Link href={pageHref(category.id, page + 1)} className="rounded-full border border-black/15 px-4 py-2 hover:bg-black/5">다음</Link> : null}
        </nav>
      ) : null}
    </>
  )
}
