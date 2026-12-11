import Link from 'next/link'
import { fetchArticlePage, fetchCanCreate } from '../lib/articles'
import { formatShortDate } from '../lib/format'
import { isAnswered, repliesOf } from '../lib/replies'
import { categoryTypeLabel, type Category } from '../lib/site'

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
  const total = result?.page.totalElements ?? 0
  return (
    <>
      <header className="mt-8 border-b border-white/25 pb-6">
        <p className="bracket font-mono text-[0.7rem] uppercase tracking-wider text-paper/45">{categoryTypeLabel[category.type]}</p>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <h1 className="font-display text-[clamp(2.6rem,11vw,4.5rem)] leading-[0.95]">{category.name}</h1>
          {canCreate ? (
            <Link href={writeHref} className="bg-accent px-5 py-3 font-mono text-xs font-medium uppercase tracking-wider text-ink hover:bg-paper">{action} [+]</Link>
          ) : !signedIn ? (
            <Link href={`/sign-in?next=${encodeURIComponent(writeHref)}`} className="border border-white/25 px-5 py-3 font-mono text-xs uppercase tracking-wider hover:border-accent hover:text-accent">로그인하고 {action}</Link>
          ) : null}
        </div>
        {category.description ? <p className="mt-4 max-w-xl leading-7 text-paper/60">{category.description}</p> : null}
        {qna ? <p className="mt-3 text-sm text-paper/50">문의 글은 작성자 본인과 운영진만 볼 수 있어요.</p> : null}
      </header>

      {!result ? (
        <p className="py-16 text-center text-paper/55">글 목록을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</p>
      ) : result.content.length === 0 ? (
        <p className="py-16 text-center text-paper/55">{qna && !signedIn ? '로그인하면 내가 남긴 문의를 볼 수 있어요.' : '아직 글이 없어요. 첫 글을 남겨 보세요.'}</p>
      ) : (
        <ul className="divide-y divide-white/10 border-b border-white/10">
          {result.content.map((article, index) => (
            <li key={article.id}>
              <Link href={`/articles/${article.id}`} className="group grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-3 gap-y-1 py-4 sm:grid-cols-[3rem_minmax(0,1fr)_auto] sm:items-baseline">
                <span className="row-span-2 font-mono text-xs text-paper/35 sm:row-span-1">{article.fixed ? <span className="text-accent">[공지]</span> : String(total - result.page.number * result.page.size - index).padStart(2, '0')}</span>
                <span className="flex min-w-0 items-baseline gap-2">
                  {qna ? <span className={`shrink-0 font-mono text-[0.65rem] ${isAnswered(article) ? 'text-accent' : 'text-paper/40'}`}>[{isAnswered(article) ? '답변 완료' : '답변 대기'}]</span> : null}
                  <span className="truncate text-base font-medium group-hover:text-accent">{article.title || '제목 없음'}</span>
                  {!qna && repliesOf(article).length ? <span className="shrink-0 font-mono text-[0.7rem] text-accent">[{repliesOf(article).length}]</span> : null}
                </span>
                <span className="font-mono text-[0.7rem] text-paper/40">{[article.maskedAuthor, formatShortDate(article.createdDate)].filter(Boolean).join(' · ')}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {result && result.page.totalPages > 1 ? (
        <nav aria-label="페이지" className="mt-8 flex items-center justify-center gap-4 font-mono text-xs uppercase">
          {page > 0 ? <Link href={pageHref(category.id, page - 1)} className="border border-white/20 px-4 py-2 hover:border-accent hover:text-accent">[←] 이전</Link> : null}
          <span className="text-paper/50">{page + 1} / {result.page.totalPages}</span>
          {page + 1 < result.page.totalPages ? <Link href={pageHref(category.id, page + 1)} className="border border-white/20 px-4 py-2 hover:border-accent hover:text-accent">다음 [→]</Link> : null}
        </nav>
      ) : null}
    </>
  )
}
