import { cookies } from 'next/headers'
import { apiBase, siteDomain } from './config'

export type StaticContentCategory = Readonly<{ id: string; name: string; description: string | null; type: string; children?: StaticContentCategory[] }>
export type StaticContentArticle = Readonly<{ id: string; title: string; content: string | null }>

const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function find(nodes: readonly StaticContentCategory[], id: string): StaticContentCategory | undefined {
  for (const node of nodes) {
    if (node.id === id) return node
    const found = find(node.children ?? [], id)
    if (found) return found
  }
}

/**
 * 이 사이트의 정적 컨텐츠(STATIC_CONTENT) 카테고리와 그 게시글을 페이지 순서(고정순서)대로 가져온다.
 * 카테고리가 없거나 다른 유형이면 null. 읽기 권한은 seesaw-api가 판단한다.
 */
export async function fetchStaticContent(categoryId: string): Promise<{ category: StaticContentCategory; articles: StaticContentArticle[] } | null> {
  if (!ID.test(categoryId)) return null
  const siteResponse = await fetch(`${apiBase}/sites/by-domain/${encodeURIComponent(siteDomain)}/context`, { cache: 'no-store' })
  if (!siteResponse.ok) throw new Error('사이트 정보를 불러오지 못했습니다.')
  const site = (await siteResponse.json()) as { categories?: StaticContentCategory[] }
  const category = find(site.categories ?? [], categoryId)
  if (!category || category.type !== 'STATIC_CONTENT') return null
  const accessToken = (await cookies()).get('SEESAW_ACCESS_TOKEN')?.value
  const response = await fetch(`${apiBase}/articles/static-content?categoryId=${encodeURIComponent(categoryId)}`, {
    cache: 'no-store',
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined
  })
  if (response.status === 404) return null
  if (!response.ok) throw new Error('페이지를 불러오지 못했습니다.')
  return { category, articles: (await response.json()) as StaticContentArticle[] }
}
