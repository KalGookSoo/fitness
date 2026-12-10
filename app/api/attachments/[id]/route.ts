import { apiBase } from '../../../../lib/config'

const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** 정적 페이지 본문의 /api/attachments/{id} 이미지를 seesaw-api에서 가져와 그대로 내려준다. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!ID.test(id)) return new Response(null, { status: 404 })
  const upstream = await fetch(`${apiBase}/attachments/${id}`, { cache: 'no-store' })
  const headers = new Headers()
  for (const name of ['content-type', 'content-length', 'cache-control', 'etag', 'last-modified']) {
    const value = upstream.headers.get(name)
    if (value) headers.set(name, value)
  }
  headers.set('x-content-type-options', 'nosniff')
  return new Response(upstream.ok ? upstream.body : null, { status: upstream.status, headers })
}
