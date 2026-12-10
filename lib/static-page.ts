import { apiBase, siteDomain } from './config'

/** 게시된 정적 페이지(GET /api/sites/{siteId}/static-pages/{slug}) */
export type PublishedStaticPage = Readonly<{
  id: string
  slug: string
  title: string
  html: string
  metaDescription: string | null
  ogImageUrl: string | null
  publishedAt: string | null
}>

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/**
 * 이 사이트의 게시 정적 페이지를 조회한다. 없거나 게시 전이면 null.
 * HTML은 게시할 때 서버(StaticPageHtmlSanitizer)가 허용 목록으로 정제한 값이다.
 */
export async function fetchStaticPage(slug: string): Promise<PublishedStaticPage | null> {
  if (!SLUG.test(slug)) return null
  const siteResponse = await fetch(`${apiBase}/sites/by-domain/${encodeURIComponent(siteDomain)}`, { cache: 'no-store' })
  if (!siteResponse.ok) throw new Error('사이트 정보를 불러오지 못했습니다.')
  const site = (await siteResponse.json()) as { id: string }
  const response = await fetch(`${apiBase}/sites/${encodeURIComponent(site.id)}/static-pages/${slug}`, { cache: 'no-store' })
  if (response.status === 404) return null
  if (!response.ok) throw new Error('페이지를 불러오지 못했습니다.')
  return response.json()
}
