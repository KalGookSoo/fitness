import { cache } from 'react'
import { apiBase, siteDomain } from './config'

export type CategoryType = 'NONE' | 'STATIC_CONTENT' | 'BOARD' | 'QNA' | 'SCHEDULE' | 'STORE' | 'BUSINESS'

export type Category = Readonly<{
  id: string
  name: string
  description: string | null
  type: CategoryType
  parentId: string | null
  sequence: number | null
  siteExposed: boolean | null
  siteExposedOrder: number | null
}>

export type Attachment = Readonly<{ id: string }>

export type Site = Readonly<{
  id: string
  name: string
  domainName: string
  description: string | null
  intro: string | null
  content: string | null
  tags: string | null
  contactNumber: string | null
  themeColor: string | null
  backgroundColor: string | null
  profileImage: Attachment | null
  backgroundImage: Attachment | null
  categories: Category[]
}>

export type MenuItem = Category & { children: MenuItem[] }

/** 사이트 도메인으로 사이트 정보와 노출 카테고리(평평한 목록)를 가져온다. 한 요청 안에서는 한 번만 부른다. */
export const fetchSite = cache(async (): Promise<Site> => {
  const response = await fetch(`${apiBase}/sites/by-domain/${encodeURIComponent(siteDomain)}/context`, { cache: 'no-store' })
  if (!response.ok) throw new Error(`사이트 정보를 불러오지 못했습니다. status=${response.status}`)
  const site = (await response.json()) as Site
  return { ...site, categories: site.categories ?? [] }
})

const bySequence = (left: Category, right: Category) => (left.sequence ?? 0) - (right.sequence ?? 0)

/** parentId로 카테고리 트리를 만든다. 순서는 콘솔의 정렬 순서(sequence)를 따른다. */
export function buildMenu(categories: readonly Category[]): MenuItem[] {
  const items = new Map<string, MenuItem>(categories.map((category) => [category.id, { ...category, children: [] }]))
  const roots: MenuItem[] = []
  for (const item of items.values()) {
    const parent = item.parentId ? items.get(item.parentId) : undefined
    if (parent) parent.children.push(item)
    else if (!item.parentId) roots.push(item)
  }
  const sort = (list: MenuItem[]) => { list.sort(bySequence); list.forEach((item) => sort(item.children)) }
  sort(roots)
  return roots
}

/** 메뉴 순서대로 펼친 목록(메뉴 그룹 제외). */
export function flattenMenu(menu: readonly MenuItem[]): MenuItem[] {
  return menu.flatMap((item) => [...(item.type === 'NONE' ? [] : [item]), ...flattenMenu(item.children)])
}

export const categoryHref = (category: Pick<Category, 'id'>) => `/categories/${encodeURIComponent(category.id)}`
export const attachmentUrl = (attachment: Attachment) => `/api/attachments/${encodeURIComponent(attachment.id)}`

export const categoryTypeLabel: Record<CategoryType, string> = {
  NONE: '메뉴',
  STATIC_CONTENT: '페이지',
  BOARD: '게시판',
  QNA: '문의',
  SCHEDULE: '일정',
  STORE: '상점',
  BUSINESS: '업체',
}

/** "#보디빌딩 #파워리프팅" 형태의 태그 문자열을 나눈다. */
export function splitTags(tags: string | null): string[] {
  return (tags ?? '').split(/[\s,]+/).map((tag) => tag.replace(/^#/, '').trim()).filter(Boolean)
}
