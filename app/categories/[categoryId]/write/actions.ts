'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { ACCESS_COOKIE } from '../../../../lib/auth'
import { MAX_IMAGES, toArticleHtml } from '../../../../lib/articles'
import { findCategory, isPostable } from '../../../../lib/categories'
import { apiBase } from '../../../../lib/config'

export type WriteState = Readonly<{ error: string | null; title?: string; body?: string }>

/** 글쓰기: 입력을 본문 HTML로 만들어 로그인한 사용자의 토큰으로 seesaw-api에 저장한다. */
export async function createArticle(categoryId: string, _state: WriteState, formData: FormData): Promise<WriteState> {
  const title = String(formData.get('title') ?? '').trim()
  const body = String(formData.get('body') ?? '')
  const images = formData.getAll('images').filter((value): value is File => value instanceof File && value.size > 0)
  const keep = { title, body }
  if (!title) return { ...keep, error: '제목을 입력해 주세요.' }
  if (title.length > 30) return { ...keep, error: '제목은 30자까지 쓸 수 있어요.' }
  if (!body.trim() && images.length === 0) return { ...keep, error: '내용을 입력해 주세요.' }
  if (images.length > MAX_IMAGES) return { ...keep, error: `사진은 ${MAX_IMAGES}장까지 올릴 수 있어요.` }
  if (images.some((image) => !image.type.startsWith('image/'))) return { ...keep, error: '사진 파일만 올릴 수 있어요.' }

  const category = await findCategory(categoryId).catch(() => null)
  if (!category || !isPostable(category)) return { ...keep, error: '글을 쓸 수 없는 메뉴예요.' }
  const accessToken = (await cookies()).get(ACCESS_COOKIE)?.value
  if (!accessToken) redirect(`/sign-in?next=${encodeURIComponent(`/categories/${categoryId}/write`)}`)

  const payload = new FormData()
  payload.set('categoryId', category.id)
  payload.set('type', 'HTML')
  payload.set('fixed', 'false')
  payload.set('title', title)
  payload.set('content', toArticleHtml(body, images.length))
  images.forEach((image) => payload.append('inlineImages', image, image.name))

  let status = 0
  try {
    const response = await fetch(`${apiBase}/articles`, { method: 'POST', body: payload, headers: { Authorization: `Bearer ${accessToken}` }, cache: 'no-store' })
    status = response.status
  } catch { return { ...keep, error: '서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.' } }
  if (status === 401) redirect(`/sign-in?error=session&next=${encodeURIComponent(`/categories/${categoryId}/write`)}`)
  if (status === 403) return { ...keep, error: '이 메뉴에 글을 쓸 권한이 없어요.' }
  if (status === 413) return { ...keep, error: '사진 용량이 너무 커요. 사진 수를 줄여 주세요.' }
  if (status < 200 || status >= 300) return { ...keep, error: '글을 저장하지 못했어요. 입력을 확인하고 다시 시도해 주세요.' }
  redirect(`/categories/${category.id}`)
}
