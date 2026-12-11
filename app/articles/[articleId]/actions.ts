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

/** 내 댓글 수정: seesaw-api POST /replies/{id} (작성자 본인만, 서버가 다시 확인) */
export async function updateReply(articleId: string, replyId: string, _state: ReplyState, formData: FormData): Promise<ReplyState> {
  const content = String(formData.get('content') ?? '').trim()
  if (!UUID.test(articleId) || !UUID.test(replyId)) return { error: '댓글을 찾을 수 없어요.' }
  if (!content) return { content, error: '내용을 입력해 주세요.' }
  if (content.length > 2000) return { content, error: '2000자까지 쓸 수 있어요.' }
  const here = `/articles/${articleId}`
  const accessToken = (await cookies()).get(ACCESS_COOKIE)?.value
  if (!accessToken) redirect(`/sign-in?next=${encodeURIComponent(here)}`)

  const payload = new FormData()
  payload.set('content', content)
  payload.set('exposed', 'true')
  let status = 0
  try {
    const response = await fetch(`${apiBase}/replies/${replyId}`, { method: 'POST', body: payload, headers: { Authorization: `Bearer ${accessToken}` }, cache: 'no-store' })
    status = response.status
  } catch { return { content, error: '서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.' } }
  if (status === 401) redirect(`/sign-in?error=session&next=${encodeURIComponent(here)}`)
  if (status === 403) return { content, error: '내가 쓴 댓글만 고칠 수 있어요.' }
  if (status === 404) return { content, error: '이미 지워진 댓글이에요.' }
  if (status < 200 || status >= 300) return { content, error: '댓글을 고치지 못했어요. 다시 시도해 주세요.' }
  redirect(`${here}#reply-${replyId}`)
}

/** 댓글 삭제: seesaw-api DELETE /replies/{id} (작성자 본인 또는 운영진, 서버가 다시 확인) */
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- useActionState가 넘기는 이전 상태(쓰지 않음)
export async function deleteReply(articleId: string, replyId: string, _state: ReplyState): Promise<ReplyState> {
  if (!UUID.test(articleId) || !UUID.test(replyId)) return { error: '댓글을 찾을 수 없어요.' }
  const here = `/articles/${articleId}`
  const accessToken = (await cookies()).get(ACCESS_COOKIE)?.value
  if (!accessToken) redirect(`/sign-in?next=${encodeURIComponent(here)}`)
  let status = 0
  try {
    const response = await fetch(`${apiBase}/replies/${replyId}`, { method: 'DELETE', headers: { Authorization: `Bearer ${accessToken}` }, cache: 'no-store' })
    status = response.status
  } catch { return { error: '서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.' } }
  if (status === 401) redirect(`/sign-in?error=session&next=${encodeURIComponent(here)}`)
  if (status === 403) return { error: '이 댓글을 지울 권한이 없어요.' }
  if (status !== 404 && (status < 200 || status >= 300)) return { error: '댓글을 지우지 못했어요. 다시 시도해 주세요.' }
  redirect(`${here}#replies`)
}
