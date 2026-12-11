import Link from 'next/link'
import { Suspense } from 'react'
import { fetchRecentArticles, fetchUpcomingEvents, type ArticleSummary, type EventSummary } from '../lib/home'
import { formatEventDate, formatShortDate, monthDay } from '../lib/format'
import { attachmentUrl, buildMenu, categoryHref, categoryTypeLabel, fetchSite, flattenMenu, splitTags, type MenuItem, type Site } from '../lib/site'

/** 메인에 최근 글을 보일 게시판: 콘솔의 '사이트 메인 노출'을 켠 게시판, 없으면 모든 게시판(메뉴 순서). */
function homeBoards(items: readonly MenuItem[]): MenuItem[] {
  const boards = items.filter((item) => item.type === 'BOARD')
  const exposed = boards.filter((item) => item.siteExposed).sort((left, right) => (left.siteExposedOrder ?? 0) - (right.siteExposedOrder ?? 0))
  return (exposed.length ? exposed : boards).slice(0, 6)
}

function Chevron() {
  return <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 shrink-0 text-faint" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="m6 3.5 4.5 4.5L6 12.5" /></svg>
}

function SectionHeader({ title, href }: { title: string; href?: string }) {
  return (
    <div className="mb-3 flex items-baseline justify-between">
      <h2 className="text-[15px] font-semibold">{title}</h2>
      {href ? <Link href={href} className="text-[13px] text-muted hover:text-paper">전체 보기</Link> : null}
    </div>
  )
}

/** 사이트 소개 카드. 화면에서 가장 큰 글자는 여기 한 곳뿐이다. */
function Hero({ site, about, community }: { site: Site; about?: MenuItem; community?: MenuItem }) {
  const tags = splitTags(site.tags)
  return (
    <section>
      <div className="relative isolate flex min-h-[21rem] flex-col justify-end overflow-hidden rounded-3xl bg-card p-6 sm:min-h-[24rem] sm:p-8">
        {site.backgroundImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={attachmentUrl(site.backgroundImage)} alt="" className="absolute inset-0 -z-10 size-full object-cover opacity-55 grayscale" />
        ) : (
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(60%_55%_at_75%_20%,rgb(242_183_5/0.10),transparent_70%)]" />
        )}
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-card via-card/70 to-transparent" />
        {tags.length ? <p className="flex flex-wrap gap-1.5">{tags.slice(0, 3).map((tag) => <span key={tag} className="chip">#{tag}</span>)}</p> : null}
        <h1 className="mt-4 max-w-xl text-[26px] font-semibold leading-[1.3] tracking-tight sm:text-[32px]">{site.intro || site.name}</h1>
        {site.content ? <p className="mt-3 max-w-md text-sm leading-6 text-muted">{site.content}</p> : null}
      </div>
      <div className="mt-3 grid gap-2 sm:flex">
        {community ? <Link href={categoryHref(community)} className="btn-primary">커뮤니티 둘러보기</Link> : null}
        {about ? <Link href={categoryHref(about)} className="btn-secondary">{about.name}</Link> : null}
      </div>
    </section>
  )
}

type RecentItem = { article: ArticleSummary; board: MenuItem }

function RecentArticles({ items, href }: { items: readonly RecentItem[]; href?: string }) {
  return (
    <section>
      <SectionHeader title="최근 글" href={href} />
      {items.length === 0 ? (
        <p className="card px-5 py-8 text-center text-sm text-muted">아직 글이 없어요. 첫 글을 남겨 보세요.</p>
      ) : (
        <ul className="space-y-2">
          {items.map(({ article, board }) => (
            <li key={article.id}>
              <Link href={`/articles/${encodeURIComponent(article.id)}`} className="card flex items-center gap-3 px-4 py-3.5 transition hover:bg-card-hover">
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{article.title || '제목 없음'}</span>
                  <span className="mt-0.5 block truncate text-xs text-faint">{[board.name, article.maskedAuthor].filter(Boolean).join(' · ')}</span>
                </span>
                <span className="shrink-0 text-xs text-faint">{formatShortDate(article.createdDate)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function UpcomingEvents({ events, href }: { events: readonly { event: EventSummary; schedule: MenuItem }[]; href: string }) {
  return (
    <section>
      <SectionHeader title="다가오는 일정" href={href} />
      {events.length === 0 ? (
        <p className="card px-5 py-8 text-center text-sm text-muted">다가오는 일정이 없어요.</p>
      ) : (
        <ul className="space-y-2">
          {events.map(({ event, schedule }) => {
            const { month, day } = monthDay(event.dtStart)
            return (
              <li key={event.id}>
                <Link href={categoryHref(schedule)} className="card flex items-center gap-4 px-4 py-3.5 transition hover:bg-card-hover">
                  <span className="flex w-10 shrink-0 flex-col items-center leading-tight">
                    <span className="text-[11px] text-faint">{month}</span>
                    <span className="text-lg font-semibold">{day}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{event.title || '제목 없는 일정'}</span>
                    <span className="mt-0.5 block truncate text-xs text-faint">{[formatEventDate(event.dtStart), event.location].filter(Boolean).join(' · ')}</span>
                  </span>
                  {event.status === 'TENTATIVE' ? <span className="chip-muted">미정</span> : null}
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

function Explore({ items, parents }: { items: readonly MenuItem[]; parents: Map<string, string> }) {
  if (!items.length) return null
  return (
    <section>
      <SectionHeader title="둘러보기" />
      <ul className="card divide-y divide-line overflow-hidden">
        {items.map((item) => (
          <li key={item.id}>
            <Link href={categoryHref(item)} className="flex items-center gap-3 px-4 py-3.5 transition hover:bg-card-hover">
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{item.name}</span>
                {item.description ? <span className="mt-0.5 block truncate text-xs text-faint">{item.description}</span> : null}
              </span>
              <span className="shrink-0 text-xs text-faint">{parents.get(item.id) ?? categoryTypeLabel[item.type]}</span>
              <Chevron />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Inquiry({ inquiry }: { inquiry?: MenuItem }) {
  if (!inquiry) return null
  return (
    <section className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="text-[15px] font-semibold">궁금한 점이 있나요?</h2>
        <p className="mt-1 text-sm text-muted">이용 문의, 제휴, 신고는 {inquiry.name}로 남겨 주세요.</p>
      </div>
      <Link href={categoryHref(inquiry)} className="btn-secondary shrink-0">{inquiry.name}</Link>
    </section>
  )
}

function SiteFooter({ site }: { site: Site }) {
  return (
    <footer className="mt-16 border-t border-line">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-1 px-5 py-8 text-xs text-faint">
        <p className="text-[13px] font-medium text-muted">{site.name}</p>
        {site.description ? <p>{site.description}</p> : null}
        {site.contactNumber ? <p>문의 {site.contactNumber}</p> : null}
        <p className="mt-3 flex gap-4"><Link href="/privacy" className="text-muted hover:text-paper">개인정보 처리방침</Link><span>© {site.domainName}</span></p>
      </div>
    </footer>
  )
}

async function Home() {
  const site = await fetchSite().catch(() => null)
  if (!site) return <p className="mx-auto max-w-xl px-5 py-24 text-center text-muted">사이트 정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</p>
  const menu = buildMenu(site.categories)
  const items = flattenMenu(menu)
  const parents = new Map(menu.flatMap((group) => group.children.map((child) => [child.id, group.name] as const)))
  const firstOf = (type: MenuItem['type']) => items.find((item) => item.type === type)
  const community = items.find((item) => item.type === 'BOARD' && parents.has(item.id)) ?? firstOf('BOARD')
  const boards = homeBoards(items)
  const schedules = items.filter((item) => item.type === 'SCHEDULE')

  const [recent, events] = await Promise.all([
    Promise.all(boards.map(async (board) => (await fetchRecentArticles(board.id, 5).catch(() => [] as ArticleSummary[])).map((article) => ({ article, board })))),
    Promise.all(schedules.map(async (schedule) => (await fetchUpcomingEvents(schedule.id).catch(() => [] as EventSummary[])).map((event) => ({ event, schedule })))),
  ])
  const recentItems = recent.flat().sort((left, right) => (right.article.createdDate ?? '').localeCompare(left.article.createdDate ?? '')).slice(0, 6)
  const upcoming = events.flat().sort((left, right) => (left.event.dtStart ?? '').localeCompare(right.event.dtStart ?? '')).slice(0, 4)

  return (
    <>
      <div className="mx-auto w-full max-w-5xl space-y-10 px-5 pt-5 sm:pt-8">
        <Hero site={site} about={firstOf('STATIC_CONTENT')} community={community} />
        <div className="grid gap-10 lg:grid-cols-2">
          <RecentArticles items={recentItems} href={community ? categoryHref(community) : undefined} />
          {schedules.length ? <UpcomingEvents events={upcoming} href={categoryHref(schedules[0])} /> : null}
        </div>
        <Explore items={items} parents={parents} />
        <Inquiry inquiry={firstOf('QNA')} />
      </div>
      <SiteFooter site={site} />
    </>
  )
}

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col">
      <Suspense fallback={<div className="mx-auto mt-8 h-[21rem] w-[calc(100%-2.5rem)] max-w-5xl animate-pulse rounded-3xl bg-card" />}>
        <Home />
      </Suspense>
    </main>
  )
}
