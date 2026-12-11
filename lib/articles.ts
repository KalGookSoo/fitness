import { apiBase } from './config'
import { authHeaders } from './home'

export type ArticleItem = Readonly<{
  id: string
  title: string | null
  content: string | null
  plainContent: string | null
  createdDate: string | null
  maskedAuthor: string | null
  createdBy: string | null
  categoryId: string | null
  fixed: boolean | null
  attachments?: { id: string; name?: string | null; mimeType?: string | null }[] | null
  replies?: unknown[] | null
  views?: unknown[] | null
}>

export type ArticlePage = Readonly<{ content: ArticleItem[]; page: { size: number; number: number; totalElements: number; totalPages: number } }>

export type ArticleDetail = Readonly<{ article: ArticleItem; previousArticleId: string | null; nextArticleId: string | null; categoryExposed?: boolean }>

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
export const PAGE_SIZE = 15
export const MAX_IMAGES = 5

/** 카테고리의 글 목록(최신순). 읽기 권한은 seesaw-api가 판단해 볼 수 있는 글만 준다. */
export async function fetchArticlePage(categoryId: string, categoryType: string, page: number): Promise<ArticlePage> {
  const params = new URLSearchParams({ categoryId, categoryType, page: String(page), size: String(PAGE_SIZE), sort: 'article.createdDate,desc' })
  const response = await fetch(`${apiBase}/articles?${params}`, { cache: 'no-store', headers: await authHeaders() })
  if (!response.ok) throw new Error(`글 목록을 불러오지 못했습니다. status=${response.status}`)
  const body = (await response.json()) as Partial<ArticlePage>
  return { content: body.content ?? [], page: body.page ?? { size: PAGE_SIZE, number: page, totalElements: 0, totalPages: 0 } }
}

/** 글 상세. 없거나 볼 수 없으면 status로 알려 준다. */
export async function fetchArticleDetail(id: string): Promise<{ ok: true; detail: ArticleDetail } | { ok: false; status: number }> {
  if (!UUID.test(id)) return { ok: false, status: 404 }
  const response = await fetch(`${apiBase}/articles/${encodeURIComponent(id)}`, { cache: 'no-store', headers: await authHeaders() })
  if (!response.ok) return { ok: false, status: response.status }
  return { ok: true, detail: (await response.json()) as ArticleDetail }
}

/** 지금 사용자가 이 카테고리에 글을 쓸 수 있는지. 비로그인은 false. */
export async function fetchCanCreate(categoryId: string): Promise<boolean> {
  try {
    const response = await fetch(`${apiBase}/categories/${encodeURIComponent(categoryId)}/capabilities`, { cache: 'no-store', headers: await authHeaders() })
    return response.ok && Boolean(((await response.json()) as { canCreate?: boolean }).canCreate)
  } catch { return false }
}

const escapeHtml = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/**
 * 글쓰기 입력(일반 글)을 본문 HTML로 만든다. 빈 줄로 문단을 나누고, 첨부한 사진은 본문 끝에 순서대로 넣는다.
 * 사진은 src="blob:…" 자리를 두면 seesaw-api가 inlineImages 순서대로 실제 첨부 주소로 바꾼다.
 */
export function toArticleHtml(text: string, imageCount: number): string {
  const paragraphs = text.replace(/\r\n/g, '\n').split(/\n{2,}/).map((block) => block.trim()).filter(Boolean)
    .map((block) => `<p>${escapeHtml(block).replace(/\n/g, '<br>')}</p>`)
  const images = Array.from({ length: imageCount }, (_, index) => `<p><img src="blob:fitness-image-${index + 1}" alt="첨부 사진 ${index + 1}"></p>`)
  return [...paragraphs, ...images].join('')
}
