import { cookies } from 'next/headers'
import { apiBase } from './config'

export type ArticleSummary = Readonly<{
  id: string
  title: string | null
  createdDate: string | null
  maskedAuthor: string | null
  plainContent: string | null
  categoryId: string | null
}>

export type EventSummary = Readonly<{
  id: string
  articleId: string | null
  title: string | null
  dtStart: string | null
  dtEnd: string | null
  location: string | null
  status: 'TENTATIVE' | 'CONFIRMED' | 'CANCELLED' | null
}>

export async function authHeaders(): Promise<HeadersInit> {
  const accessToken = (await cookies()).get('SEESAW_ACCESS_TOKEN')?.value
  return accessToken ? { Accept: 'application/json', Authorization: `Bearer ${accessToken}` } : { Accept: 'application/json' }
}

/** 게시판 카테고리의 최근 글. 읽기 권한은 seesaw-api가 판단한다. */
export async function fetchRecentArticles(categoryId: string, size = 4): Promise<ArticleSummary[]> {
  const params = new URLSearchParams({ categoryId, categoryType: 'BOARD', page: '0', size: String(size), sort: 'article.createdDate,desc' })
  const response = await fetch(`${apiBase}/articles?${params}`, { cache: 'no-store', headers: await authHeaders() })
  if (!response.ok) throw new Error(`최근 글을 불러오지 못했습니다. status=${response.status}`)
  return ((await response.json()) as { content?: ArticleSummary[] }).content ?? []
}

/** seesaw-api가 받는 LocalDateTime(yyyy-MM-ddTHH:mm:ss)을 한국 시간으로 만든다. */
function seoulDateTime(date: Date): string {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(date).map((part) => [part.type, part.value]))
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}`
}

/** 일정 카테고리에서 지금부터 days일 안의 일정을 시작 시각 순으로. */
export async function fetchUpcomingEvents(categoryId: string, days = 60): Promise<EventSummary[]> {
  const now = new Date()
  const params = new URLSearchParams({ categoryId, start: seoulDateTime(now), end: seoulDateTime(new Date(now.getTime() + days * 86_400_000)) })
  const response = await fetch(`${apiBase}/events?${params}`, { cache: 'no-store', headers: await authHeaders() })
  if (!response.ok) throw new Error(`일정을 불러오지 못했습니다. status=${response.status}`)
  const events = (await response.json()) as EventSummary[]
  return events.filter((event) => event.status !== 'CANCELLED').sort((left, right) => (left.dtStart ?? '').localeCompare(right.dtStart ?? ''))
}
