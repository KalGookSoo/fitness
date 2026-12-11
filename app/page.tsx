import Link from 'next/link'
import { Suspense } from 'react'
import { fetchRecentArticles, fetchUpcomingEvents, type ArticleSummary, type EventSummary } from '../lib/home'
import { formatEventDate, formatShortDate, monthDay } from '../lib/format'
import { Wordmark } from '../components/site-header'
import { attachmentUrl, buildMenu, categoryHref, categoryTypeLabel, fetchSite, flattenMenu, splitTags, type MenuItem, type Site } from '../lib/site'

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

const pad = (value: number) => String(value).padStart(2, '0')

/** 원형 버튼(강조색). 레퍼런스의 둥근 CTA 무드 */
function CircleLink({ href, children, className = '' }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <Link href={href} className={`grid shrink-0 place-items-center rounded-full bg-accent p-4 text-center font-display text-lg uppercase leading-tight text-ink transition hover:scale-105 hover:bg-paper ${className}`}>
      <span>{children}<span className="mt-1 block font-mono text-xs">[+]</span></span>
    </Link>
  )
}

function Hero({ site, about, community }: { site: Site; about?: MenuItem; community?: MenuItem }) {
  const tags = splitTags(site.tags)
  return (
    <section className="border-b border-white/10">
      <div className="mx-auto w-full max-w-6xl px-5 pt-6 sm:pt-10">
        <div className="flex justify-between font-mono text-[0.7rem] uppercase tracking-wider text-paper/45">
          <span className="bracket">Free Weight Labs</span>
          <span className="bracket">{site.domainName}</span>
        </div>
        <h1 className="relative z-10 mt-8 text-center font-display uppercase leading-[0.86] sm:mt-10">
          <span className="block text-[clamp(3.4rem,15vw,10rem)]">Free Weight</span>
          <span className="-mb-[0.18em] block text-[clamp(3.4rem,15vw,10rem)] text-accent">Labs.</span>
        </h1>
      </div>
      <div className="relative">
        <div className="relative mx-auto aspect-[4/5] w-full max-w-6xl overflow-hidden bg-panel sm:aspect-[16/7]">
          {site.backgroundImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={attachmentUrl(site.backgroundImage)} alt="" className="absolute inset-0 size-full object-cover contrast-125 grayscale" />
          ) : (
            <div aria-hidden="true" className="absolute inset-0 grid place-items-center bg-[repeating-linear-gradient(135deg,#151515_0,#151515_12px,#111_12px,#111_24px)]">
              <span className="font-display text-[28vw] leading-none text-white/[0.04] sm:text-[16rem]">FWL</span>
            </div>
          )}
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5 pr-36 sm:p-8 sm:pr-52">
            <p className="max-w-2xl font-display text-[clamp(1.6rem,6vw,3rem)] leading-[1.1]">{site.intro || site.name}</p>
          </div>
        </div>
        {community ? <CircleLink href={categoryHref(community)} className="absolute -bottom-14 right-5 size-28 sm:right-10 sm:size-36 sm:text-xl">커뮤니티</CircleLink> : null}
      </div>
      <div className="mx-auto grid w-full max-w-6xl gap-6 px-5 pb-12 pt-8 sm:grid-cols-[1fr_auto] sm:items-end">
        <div className="max-w-xl pr-28 sm:pr-0">
          {site.content ? <p className="leading-7 text-paper/70">{site.content}</p> : null}
          {tags.length ? (
            <ul className="mt-5 flex flex-wrap gap-x-3 gap-y-1 font-mono text-xs uppercase text-paper/55" aria-label="관심 종목">
              {tags.map((tag) => <li key={tag}>[#{tag}]</li>)}
            </ul>
          ) : null}
        </div>
        {about ? <Link href={categoryHref(about)} className="justify-self-start font-mono text-xs uppercase tracking-wider text-accent hover:text-paper sm:mr-44">{about.name} 보기 [→]</Link> : null}
      </div>
    </section>
  )
}

/** [ 라벨 ] ─── 아래에 굵은 압축형 제목. 마지막 구절만 강조색 */
function SectionTitle({ label, title, accent, href }: { label: string; title: string; accent?: string; href?: string }) {
  return (
    <div>
      <div className="flex items-center gap-4 font-mono text-[0.7rem] uppercase tracking-wider text-paper/45">
        <span className="bracket shrink-0">{label}</span>
        <span aria-hidden="true" className="h-px flex-1 bg-white/12" />
        {href ? <Link href={href} className="shrink-0 text-accent hover:text-paper">전체 보기 [+]</Link> : null}
      </div>
      <h2 className="mt-5 font-display text-[clamp(2.4rem,9vw,4.5rem)] leading-[0.95]">{title}{accent ? <> <span className="text-accent">{accent}</span></> : null}</h2>
    </div>
  )
}

function QuickMenu({ items, parents }: { items: readonly MenuItem[]; parents: Map<string, string> }) {
  if (!items.length) return null
  return (
    <section className="mx-auto w-full max-w-6xl px-5 pb-16 pt-20 sm:pt-24">
      <SectionTitle label="Menu" title="무엇을" accent="해 볼까요?" />
      <ul className="mt-8 grid grid-cols-2 border-l border-t border-white/12 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((item, index) => (
          <li key={item.id} className="border-b border-r border-white/12">
            <Link href={categoryHref(item)} className="group flex h-full min-h-40 flex-col justify-between gap-6 p-4 transition hover:bg-accent hover:text-ink sm:min-h-48 sm:p-5">
              <span className="flex justify-between font-mono text-[0.7rem] uppercase text-paper/45 group-hover:text-ink/70">
                <span>[{pad(index + 1)}]</span><span>{categoryTypeLabel[item.type]}</span>
              </span>
              <span>
                <span className="block font-display text-[1.65rem] leading-none sm:text-3xl">{item.name}</span>
                {parents.get(item.id) ? <span className="mt-2 block font-mono text-[0.7rem] text-paper/45 group-hover:text-ink/70">{parents.get(item.id)}</span> : null}
                {item.description ? <span className="mt-2 line-clamp-2 text-xs leading-5 text-paper/55 group-hover:text-ink/75">{item.description}</span> : null}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

function ArticleList({ articles }: { articles: readonly ArticleSummary[] }) {
  if (!articles.length) return <p className="py-10 text-center text-sm text-paper/45">아직 글이 없어요. 첫 글을 남겨 보세요.</p>
  return (
    <ul className="divide-y divide-white/10">
      {articles.map((article) => (
        <li key={article.id}>
          <Link href={`/articles/${encodeURIComponent(article.id)}`} className="flex items-baseline gap-3 py-3 hover:text-accent">
            <span className="min-w-0 flex-1 truncate">{article.title || '제목 없음'}</span>
            <span className="shrink-0 font-mono text-[0.7rem] text-paper/40">{formatShortDate(article.createdDate)}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

async function BoardCard({ board, parent }: { board: MenuItem; parent?: string }) {
  const articles = await fetchRecentArticles(board.id, 5).catch(() => null)
  return (
    <article className="flex flex-col bg-ink p-5 sm:p-6">
      <header className="flex items-end justify-between gap-3 border-b border-white/25 pb-3">
        <h3 className="font-display text-2xl leading-none">{board.name}{parent ? <span className="bracket ml-2 align-middle font-mono text-[0.65rem] text-paper/40">{parent}</span> : null}</h3>
        <Link href={categoryHref(board)} className="shrink-0 font-mono text-[0.7rem] uppercase text-accent hover:text-paper">더 보기 [+]</Link>
      </header>
      {articles ? <ArticleList articles={articles} /> : <p className="py-10 text-center text-sm text-paper/45">글을 불러오지 못했어요.</p>}
    </article>
  )
}

function BoardSkeleton() {
  return <div className="h-64 animate-pulse bg-panel" />
}

function LatestBoards({ boards, parents }: { boards: readonly MenuItem[]; parents: Map<string, string> }) {
  if (!boards.length) return null
  return (
    <section className="mx-auto w-full max-w-6xl px-5 py-16">
      <SectionTitle label="Latest" title="최근 올라온" accent="글" />
      <div className="mt-8 grid gap-px border border-white/12 bg-white/12 md:grid-cols-2">
        {boards.map((board) => (
          <Suspense key={board.id} fallback={<BoardSkeleton />}>
            <BoardCard board={board} parent={parents.get(board.id)} />
          </Suspense>
        ))}
      </div>
    </section>
  )
}

function EventItem({ event, schedule }: { event: EventSummary; schedule: MenuItem }) {
  const { month, day } = monthDay(event.dtStart)
  return (
    <li>
      <Link href={categoryHref(schedule)} className="group flex items-center gap-4 py-4 hover:text-accent">
        <span className="flex w-16 shrink-0 flex-col items-center bg-accent py-2 text-ink">
          <span className="font-mono text-[0.65rem] uppercase">{month}</span>
          <span className="font-display text-3xl leading-none">{day}</span>
        </span>
        <span className="min-w-0">
          <span className="block truncate text-lg font-bold">{event.title || '제목 없는 일정'}</span>
          <span className="mt-1 block truncate font-mono text-xs text-paper/50">{[formatEventDate(event.dtStart), event.location].filter(Boolean).join(' · ')}{event.status === 'TENTATIVE' ? ' · 미정' : ''}</span>
        </span>
      </Link>
    </li>
  )
}

async function UpcomingEvents({ schedules }: { schedules: readonly MenuItem[] }) {
  const results = await Promise.all(schedules.map(async (schedule) => ({ schedule, events: await fetchUpcomingEvents(schedule.id).catch(() => [] as EventSummary[]) })))
  const events = results.flatMap(({ schedule, events }) => events.map((event) => ({ schedule, event })))
    .sort((left, right) => (left.event.dtStart ?? '').localeCompare(right.event.dtStart ?? '')).slice(0, 5)
  if (!events.length) return <p className="mt-8 border border-dashed border-white/20 p-8 text-center text-sm text-paper/50">다가오는 일정이 없어요. 함께할 모임이나 대회 일정을 올려 주세요.</p>
  return <ul className="mt-6 divide-y divide-white/10 border-y border-white/10">{events.map(({ schedule, event }) => <EventItem key={event.id} event={event} schedule={schedule} />)}</ul>
}

function ScheduleSection({ schedules }: { schedules: readonly MenuItem[] }) {
  if (!schedules.length) return null
  return (
    <section className="mx-auto w-full max-w-6xl px-5 py-16">
      <SectionTitle label="Schedule" title="다가오는" accent="모임·대회" href={categoryHref(schedules[0])} />
      <Suspense fallback={<div className="mt-8 h-40 animate-pulse bg-panel" />}>
        <UpcomingEvents schedules={schedules} />
      </Suspense>
    </section>
  )
}

function InquiryBand({ inquiry }: { inquiry?: MenuItem }) {
  if (!inquiry) return null
  return (
    <section className="border-t border-white/10">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-5 py-16 sm:flex-row sm:items-center sm:justify-between sm:py-20">
        <div>
          <p className="bracket font-mono text-[0.7rem] uppercase tracking-wider text-paper/45">Contact</p>
          <h2 className="mt-5 font-display text-[clamp(2.4rem,9vw,4.5rem)] leading-[0.95]">궁금한 점이<br /><span className="text-accent">있나요?</span></h2>
          <p className="mt-5 max-w-md text-sm leading-6 text-paper/60">이용 문의, 제휴, 신고는 {inquiry.name}로 남겨 주세요. 운영진이 직접 답해 드려요.</p>
        </div>
        <CircleLink href={categoryHref(inquiry)} className="size-36 self-end sm:size-44 sm:self-auto sm:text-2xl">{inquiry.name}</CircleLink>
      </div>
    </section>
  )
}

function SiteFooter({ site }: { site: Site }) {
  return (
    <footer className="border-t border-white/10">
      <div className="mx-auto w-full max-w-6xl px-5 pb-8 pt-12">
        <Wordmark name={site.name} className="block text-[clamp(2.6rem,12vw,7rem)]" />
        <div className="mt-8 flex flex-col gap-2 border-t border-white/12 pt-6 font-mono text-xs text-paper/50 sm:flex-row sm:justify-between">
          <div className="space-y-1">
            {site.description ? <p>{site.description}</p> : null}
            {site.contactNumber ? <p>문의 {site.contactNumber}</p> : null}
            <p>© {site.name} · {site.domainName}</p>
          </div>
          <Link href="/privacy" className="text-paper/80 hover:text-accent">[ 개인정보 처리방침 ]</Link>
        </div>
      </div>
    </footer>
  )
}

async function Home() {
  const site = await fetchSite().catch(() => null)
  if (!site) {
    return <p className="mx-auto max-w-xl px-5 py-24 text-center text-paper/60">사이트 정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</p>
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
      <Suspense fallback={<div className="min-h-[28rem] animate-pulse bg-panel" />}>
        <Home />
      </Suspense>
    </main>
  )
}
