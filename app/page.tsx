import Link from 'next/link'
import { Suspense } from 'react'
import { fetchRecentArticles, fetchUpcomingEvents, type ArticleSummary, type EventSummary } from '../lib/home'
import { formatEventDate, formatShortDate, monthDay } from '../lib/format'
import { attachmentUrl, buildMenu, categoryHref, categoryTypeLabel, fetchSite, flattenMenu, splitTags, type MenuItem, type Site } from '../lib/site'

const typeIcon: Partial<Record<MenuItem['type'], string>> = { STATIC_CONTENT: '📖', BOARD: '🏋️', QNA: '💬', SCHEDULE: '📅' }

/** 메인에 최근 글을 보일 게시판: 콘솔의 '사이트 메인 노출'을 켠 게시판, 없으면 모든 게시판(메뉴 순서). */
function homeBoards(items: readonly MenuItem[]): MenuItem[] {
  const boards = items.filter((item) => item.type === 'BOARD')
  const exposed = boards.filter((item) => item.siteExposed).sort((left, right) => (left.siteExposedOrder ?? 0) - (right.siteExposedOrder ?? 0))
  return (exposed.length ? exposed : boards).slice(0, 6)
}

/** 메뉴 그룹 아래에 있으면 "커뮤니티 · 자유게시판"처럼 위치를 붙인다. */
function parentNames(menu: readonly MenuItem[]): Map<string, string> {
  return new Map(menu.flatMap((group) => group.children.map((child) => [child.id, group.name] as const)))
}

function Hero({ site, about, community }: { site: Site; about?: MenuItem; community?: MenuItem }) {
  const tags = splitTags(site.tags)
  return (
    <section className="relative isolate overflow-hidden bg-[#171717] text-white">
      {site.backgroundImage ? (
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-cover bg-center opacity-45" style={{ backgroundImage: `url(${attachmentUrl(site.backgroundImage)})` }} />
      ) : null}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-[#171717] via-[#171717]/60 to-transparent" />
      <div className="mx-auto flex min-h-[28rem] w-full max-w-6xl flex-col justify-end px-5 pb-14 pt-24 sm:min-h-[34rem]">
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#f2b705]">Free Weight Labs</p>
        <h1 className="mt-4 max-w-3xl text-4xl font-black leading-tight tracking-tight sm:text-6xl">{site.intro || site.name}</h1>
        {site.content ? <p className="mt-5 max-w-xl text-base leading-7 text-white/75 sm:text-lg">{site.content}</p> : null}
        {tags.length ? (
          <ul className="mt-6 flex flex-wrap gap-2" aria-label="관심 종목">
            {tags.map((tag) => <li key={tag} className="rounded-full border border-white/25 px-3 py-1 text-xs font-semibold text-white/85">#{tag}</li>)}
          </ul>
        ) : null}
        <div className="mt-8 flex flex-wrap gap-3">
          {community ? <Link href={categoryHref(community)} className="rounded-full bg-[#f2b705] px-6 py-3 text-sm font-black text-[#171717] hover:bg-[#ffc81a]">커뮤니티 둘러보기</Link> : null}
          {about ? <Link href={categoryHref(about)} className="rounded-full border border-white/40 px-6 py-3 text-sm font-bold hover:bg-white/10">{about.name} 보기</Link> : null}
        </div>
      </div>
    </section>
  )
}

function SectionTitle({ eyebrow, title, href }: { eyebrow: string; title: string; href?: string }) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#9a7300]">{eyebrow}</p>
        <h2 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">{title}</h2>
      </div>
      {href ? <Link href={href} className="shrink-0 text-sm font-bold text-black/60 hover:text-black">전체 보기 →</Link> : null}
    </div>
  )
}

function QuickMenu({ items, parents }: { items: readonly MenuItem[]; parents: Map<string, string> }) {
  if (!items.length) return null
  return (
    <section className="mx-auto w-full max-w-6xl px-5 py-14">
      <SectionTitle eyebrow="Menu" title="무엇을 해 볼까요?" />
      <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((item) => (
          <li key={item.id}>
            <Link href={categoryHref(item)} className="flex h-full flex-col rounded-2xl border border-black/10 bg-white p-4 transition hover:-translate-y-0.5 hover:border-[#f2b705] hover:shadow-md">
              <span aria-hidden="true" className="text-2xl">{typeIcon[item.type] ?? '•'}</span>
              <span className="mt-3 font-black">{item.name}</span>
              <span className="mt-1 text-xs text-black/50">{[parents.get(item.id), categoryTypeLabel[item.type]].filter(Boolean).join(' · ')}</span>
              {item.description ? <span className="mt-2 line-clamp-2 text-sm text-black/60">{item.description}</span> : null}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

function ArticleList({ articles }: { articles: readonly ArticleSummary[] }) {
  if (!articles.length) return <p className="py-8 text-center text-sm text-black/45">아직 글이 없어요. 첫 글을 남겨 보세요.</p>
  return (
    <ul className="divide-y divide-black/10">
      {articles.map((article) => (
        <li key={article.id}>
          <Link href={`/articles/${encodeURIComponent(article.id)}`} className="flex items-baseline gap-3 py-3 hover:text-[#9a7300]">
            <span className="min-w-0 flex-1 truncate font-semibold">{article.title || '제목 없음'}</span>
            <span className="shrink-0 text-xs text-black/45">{[article.maskedAuthor, formatShortDate(article.createdDate)].filter(Boolean).join(' · ')}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

async function BoardCard({ board, parent }: { board: MenuItem; parent?: string }) {
  const articles = await fetchRecentArticles(board.id, 5).catch(() => null)
  return (
    <article className="flex flex-col rounded-2xl border border-black/10 bg-white p-5">
      <header className="flex items-baseline justify-between gap-3 border-b-2 border-[#171717] pb-3">
        <h3 className="text-lg font-black">{board.name}{parent ? <span className="ml-2 text-xs font-semibold text-black/40">{parent}</span> : null}</h3>
        <Link href={categoryHref(board)} className="text-xs font-bold text-black/55 hover:text-black">더 보기</Link>
      </header>
      {articles ? <ArticleList articles={articles} /> : <p className="py-8 text-center text-sm text-black/45">글을 불러오지 못했어요.</p>}
    </article>
  )
}

function BoardSkeleton() {
  return <div className="h-64 animate-pulse rounded-2xl border border-black/10 bg-white" />
}

function LatestBoards({ boards, parents }: { boards: readonly MenuItem[]; parents: Map<string, string> }) {
  if (!boards.length) return null
  return (
    <section className="border-y border-black/10 bg-[#e4e4e1]">
      <div className="mx-auto w-full max-w-6xl px-5 py-14">
        <SectionTitle eyebrow="Latest" title="최근 올라온 글" />
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {boards.map((board) => (
            <Suspense key={board.id} fallback={<BoardSkeleton />}>
              <BoardCard board={board} parent={parents.get(board.id)} />
            </Suspense>
          ))}
        </div>
      </div>
    </section>
  )
}

function EventItem({ event, schedule }: { event: EventSummary; schedule: MenuItem }) {
  const { month, day } = monthDay(event.dtStart)
  return (
    <li>
      <Link href={categoryHref(schedule)} className="flex items-center gap-4 rounded-2xl border border-black/10 bg-white p-4 hover:border-[#f2b705]">
        <span className="flex w-14 shrink-0 flex-col items-center rounded-xl bg-[#171717] py-2 text-white">
          <span className="text-[0.65rem] font-bold text-[#f2b705]">{month}</span>
          <span className="text-2xl font-black leading-none">{day}</span>
        </span>
        <span className="min-w-0">
          <span className="block truncate font-bold">{event.title || '제목 없는 일정'}</span>
          <span className="mt-1 block truncate text-sm text-black/55">{[formatEventDate(event.dtStart), event.location].filter(Boolean).join(' · ')}{event.status === 'TENTATIVE' ? ' · 미정' : ''}</span>
        </span>
      </Link>
    </li>
  )
}

async function UpcomingEvents({ schedules }: { schedules: readonly MenuItem[] }) {
  const results = await Promise.all(schedules.map(async (schedule) => ({ schedule, events: await fetchUpcomingEvents(schedule.id).catch(() => [] as EventSummary[]) })))
  const events = results.flatMap(({ schedule, events }) => events.map((event) => ({ schedule, event })))
    .sort((left, right) => (left.event.dtStart ?? '').localeCompare(right.event.dtStart ?? '')).slice(0, 5)
  if (!events.length) return <p className="mt-6 rounded-2xl border border-dashed border-black/20 p-8 text-center text-sm text-black/50">다가오는 일정이 없어요. 함께할 모임이나 대회 일정을 올려 주세요.</p>
  return <ul className="mt-6 space-y-3">{events.map(({ schedule, event }) => <EventItem key={event.id} event={event} schedule={schedule} />)}</ul>
}

function ScheduleSection({ schedules }: { schedules: readonly MenuItem[] }) {
  if (!schedules.length) return null
  return (
    <section className="mx-auto w-full max-w-6xl px-5 py-14">
      <SectionTitle eyebrow="Schedule" title="다가오는 모임·대회" href={categoryHref(schedules[0])} />
      <Suspense fallback={<div className="mt-6 h-40 animate-pulse rounded-2xl bg-white" />}>
        <UpcomingEvents schedules={schedules} />
      </Suspense>
    </section>
  )
}

function InquiryBand({ inquiry }: { inquiry?: MenuItem }) {
  if (!inquiry) return null
  return (
    <section className="mx-auto w-full max-w-6xl px-5 pb-16">
      <div className="flex flex-col items-start gap-5 rounded-3xl bg-[#f2b705] p-8 sm:flex-row sm:items-center sm:justify-between sm:p-10">
        <div>
          <h2 className="text-2xl font-black tracking-tight">궁금한 점이 있나요?</h2>
          <p className="mt-2 text-sm font-medium text-black/70">이용 문의, 제휴, 신고는 {inquiry.name}로 남겨 주세요. 운영진이 답해 드려요.</p>
        </div>
        <Link href={categoryHref(inquiry)} className="shrink-0 rounded-full bg-[#171717] px-6 py-3 text-sm font-black text-white hover:bg-black">{inquiry.name}하기</Link>
      </div>
    </section>
  )
}

function SiteFooter({ site }: { site: Site }) {
  return (
    <footer className="border-t border-black/10 bg-[#171717] text-white/70">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-5 py-10 text-sm">
        <p className="text-base font-black text-white">{site.name}</p>
        {site.description ? <p>{site.description}</p> : null}
        {site.contactNumber ? <p>문의 {site.contactNumber}</p> : null}
        <p className="mt-4 flex gap-4 text-xs"><Link href="/privacy" className="font-bold text-white/80 hover:text-white">개인정보 처리방침</Link></p>
        <p className="text-xs text-white/40">© {site.name} · {site.domainName}</p>
      </div>
    </footer>
  )
}

async function Home() {
  const site = await fetchSite().catch(() => null)
  if (!site) {
    return <p className="mx-auto max-w-xl px-5 py-24 text-center text-black/60">사이트 정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</p>
  }
  const menu = buildMenu(site.categories)
  const items = flattenMenu(menu)
  const parents = parentNames(menu)
  const firstOf = (type: MenuItem['type']) => items.find((item) => item.type === type)
  const community = items.find((item) => item.type === 'BOARD' && parents.has(item.id)) ?? firstOf('BOARD')
  return (
    <>
      <Hero site={site} about={firstOf('STATIC_CONTENT')} community={community} />
      <QuickMenu items={items} parents={parents} />
      <LatestBoards boards={homeBoards(items)} parents={parents} />
      <ScheduleSection schedules={items.filter((item) => item.type === 'SCHEDULE')} />
      <InquiryBand inquiry={firstOf('QNA')} />
      <SiteFooter site={site} />
    </>
  )
}

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col">
      <Suspense fallback={<div className="min-h-[28rem] animate-pulse bg-[#171717]" />}>
        <Home />
      </Suspense>
    </main>
  )
}
