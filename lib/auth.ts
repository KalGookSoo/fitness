import { cookies } from 'next/headers'
import { apiBase, siteDomain } from './config'

export const ACCESS_COOKIE = 'SEESAW_ACCESS_TOKEN'
export const REFRESH_COOKIE = 'SEESAW_REFRESH_TOKEN'
export const STATE_COOKIE = 'fitness_oauth_state'
export const NEXT_COOKIE = 'fitness_oauth_next'

export type CurrentUser = Readonly<{ userId: string; username: string; email: string | null; authorities: string[] }>

type Claims = Readonly<{ siteId?: string; purpose?: string; exp?: number }>

/** JWT 본문을 읽기만 한다(서명 검증은 seesaw-api가 한다). */
export function readClaims(token: string | undefined): Claims | null {
  if (!token) return null
  try { return JSON.parse(Buffer.from(token.split('.')[1] ?? '', 'base64url').toString()) as Claims } catch { return null }
}

/** 로그인 뒤 돌아갈 주소. 다른 사이트로 보내지 않도록 이 사이트 안의 경로만 받는다. */
export function safeNext(value: string | null | undefined): string {
  return value && value.startsWith('/') && !value.startsWith('//') && !value.startsWith('/\\') ? value : '/'
}

/** 사이트 도메인으로 사이트 ID를 찾는다. 로그인 토큰은 사이트마다 따로 발급된다. */
export async function fetchSiteId(): Promise<string | null> {
  const response = await fetch(`${apiBase}/sites/by-domain/${encodeURIComponent(siteDomain)}`, { cache: 'no-store' })
  if (!response.ok) return null
  return ((await response.json()) as { id?: string }).id ?? null
}

/** 이 사이트용 웹 토큰이면 seesaw-api /me로 확인한 사용자, 아니면 null. */
export async function fetchCurrentUser(siteId: string): Promise<CurrentUser | null> {
  const accessToken = (await cookies()).get(ACCESS_COOKIE)?.value
  const claims = readClaims(accessToken)
  if (!accessToken || claims?.purpose !== 'WEB' || claims.siteId !== siteId) return null
  try {
    const response = await fetch(`${apiBase}/me`, { cache: 'no-store', headers: { Accept: 'application/json', Authorization: `Bearer ${accessToken}` } })
    return response.ok ? ((await response.json()) as CurrentUser) : null
  } catch { return null }
}

export const signInErrors: Record<string, string> = {
  config: '네이버 로그인 설정이 아직 준비되지 않았어요. 운영진에게 알려 주세요.',
  site: '사이트 정보를 확인하지 못했어요. 잠시 후 다시 시도해 주세요.',
  denied: '네이버 로그인을 취소했어요. 필요할 때 다시 시도해 주세요.',
  auth: '로그인을 완료하지 못했어요. 다시 시도해 주세요.',
  session: '로그인 시간이 지나 다시 로그인이 필요해요.',
}
