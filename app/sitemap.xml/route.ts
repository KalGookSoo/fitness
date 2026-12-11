import { apiBase, siteDomain } from '../../lib/config'

/**
 * seesaw-web-v2와 같은 방식: seesaw-api가 만든 사이트맵을 그대로 넘긴다.
 * API는 카테고리 주소를 /articles?categoryId=… 로 만들고, proxy.ts가 이를 /categories/{id}로 넘긴다.
 */
export async function GET() {
  const params = new URLSearchParams({ origin: `https://${siteDomain}`, domainName: siteDomain })
  const response = await fetch(`${apiBase}/test/sitemap.xml?${params}`, { cache: 'no-store' })
  if (!response.ok) return new Response(null, { status: 502 })
  return new Response(response.body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } })
}
