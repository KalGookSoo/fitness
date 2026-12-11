'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { ACCESS_COOKIE } from '../../../lib/auth'
import { UUID } from '../../../lib/articles'
import { apiBase } from '../../../lib/config'

export type ReplyState = Readonly<{ error: string | null; content?: string }>

/** 댓글(문의 글이면 추가 문의) 저장: 로그인한 사용자의 토큰으로 seesaw-api POST /replies */
export async function createReply(articleId: string, _state: ReplyState, formData: FormData): Promise<ReplyState> {
  const content = String(formData.get('content') ?? '').trim()
  if (!UUID.test(articleId)) return { error: '글을 찾을 수 없어요.' }
  if (!content) return { content, error: '내용을 입력해 주세요.' }
  if (content.length > 2000) return { content, error: '2000자까지 쓸 수 있어요.' }
  const here = `/articles/${articleId}`
  const accessToken = (await cookies()).get(ACCESS_COOKIE)?.value
  if (!accessToken) redirect(`/sign-in?next=${encodeURIComponent(here)}`)

  const payload = new FormData()
  payload.set('articleId', articleId)
  payload.set('content', content)
  payload.set('exposed', 'true')
  let status = 0
  try {
    const response = await fetch(`${apiBase}/replies`, { method: 'POST', body: payload, headers: { Authorization: `Bearer ${accessToken}` }, cache: 'no-store' })
    status = response.status
  } catch { return { content, error: '서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.' } }
  if (status === 401) redirect(`/sign-in?error=session&next=${encodeURIComponent(here)}`)
  if (status === 403) return { content, error: '이 글에 댓글을 쓸 권한이 없어요.' }
  if (status < 200 || status >= 300) return { content, error: '댓글을 저장하지 못했어요. 다시 시도해 주세요.' }
  redirect(`${here}#replies`)
}
