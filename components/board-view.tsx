import Link from 'next/link'
import { fetchArticlePage, fetchCanCreate } from '../lib/articles'
import { formatShortDate } from '../lib/format'
import { isAnswered, repliesOf } from '../lib/replies'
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
  const action = qna ? '문의하기' : '글쓰기'
  return (
    <>
      <header className="mt-4 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-[22px] font-semibold tracking-tight">{category.name}</h1>
          {category.description ? <p className="mt-1 text-sm text-muted">{category.description}</p> : null}
          {qna ? <p className="mt-1 text-xs text-faint">문의 글은 작성자 본인과 운영진만 볼 수 있어요.</p> : null}
        </div>
        {canCreate ? (
          <Link href={writeHref} className="btn-primary shrink-0 px-4 py-2.5 text-[13px]">{action}</Link>
        ) : !signedIn ? (
          <Link href={`/sign-in?next=${encodeURIComponent(writeHref)}`} className="btn-secondary shrink-0 px-4 py-2.5 text-[13px]">로그인</Link>
        ) : null}
      </header>

      {!result ? (
        <p className="card mt-6 px-5 py-10 text-center text-sm text-muted">글 목록을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</p>
      ) : result.content.length === 0 ? (
        <p className="card mt-6 px-5 py-10 text-center text-sm text-muted">{qna && !signedIn ? '로그인하면 내가 남긴 문의를 볼 수 있어요.' : '아직 글이 없어요. 첫 글을 남겨 보세요.'}</p>
      ) : (
        <ul className="card mt-6 divide-y divide-line overflow-hidden">
          {result.content.map((article) => {
            const replyCount = repliesOf(article).length
            return (
              <li key={article.id}>
                <Link href={`/articles/${article.id}`} className="flex items-center gap-3 px-4 py-3.5 transition hover:bg-card-hover">
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      {article.fixed ? <span className="chip-muted shrink-0">공지</span> : null}
                      <span className="truncate text-sm font-medium">{article.title || '제목 없음'}</span>
                      {!qna && replyCount ? <span className="shrink-0 text-xs text-faint">{replyCount}</span> : null}
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-faint">{[article.maskedAuthor, formatShortDate(article.createdDate)].filter(Boolean).join(' · ')}</span>
                  </span>
                  {qna ? (isAnswered(article) ? <span className="chip shrink-0">답변 완료</span> : <span className="chip-muted shrink-0">답변 대기</span>) : null}
                </Link>
              </li>
            )
          })}
        </ul>
      )}

      {result && result.page.totalPages > 1 ? (
        <nav aria-label="페이지" className="mt-6 flex items-center justify-center gap-2 text-[13px]">
          {page > 0 ? <Link href={pageHref(category.id, page - 1)} className="btn-secondary px-4 py-2">이전</Link> : null}
          <span className="px-2 text-faint">{page + 1} / {result.page.totalPages}</span>
          {page + 1 < result.page.totalPages ? <Link href={pageHref(category.id, page + 1)} className="btn-secondary px-4 py-2">다음</Link> : null}
        </nav>
      ) : null}
    </>
  )
}
