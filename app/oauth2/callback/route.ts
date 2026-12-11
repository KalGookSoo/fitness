import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { NEXT_COOKIE, STATE_COOKIE, fetchSiteId, safeNext } from '../../../lib/auth'
import { apiBase } from '../../../lib/config'

/**
 * 네이버가 돌려준 인가 코드를 서버에서 액세스 토큰으로 바꾸고, seesaw-api에 넘겨 이 사이트용 로그인 쿠키를 받는다.
 * 처음 로그인하면 seesaw-api가 계정과 사이트 회원(ROLE_USER)을 만든다.
 */
export async function GET(request: Request) {
  const url = new URL(request.url)
  const store = await cookies()
  const expected = store.get(STATE_COOKIE)?.value
  const next = safeNext(store.get(NEXT_COOKIE)?.value)
  const clear = (response: NextResponse) => {
    for (const name of [STATE_COOKIE, NEXT_COOKIE]) response.cookies.set(name, '', { path: '/', maxAge: 0 })
    return response
  }
  const fail = (error: string) => clear(NextResponse.redirect(new URL(`/sign-in?error=${error}&next=${encodeURIComponent(next)}`, request.url)))

  if (url.searchParams.get('error')) return fail('denied')
  const code = url.searchParams.get('code')
  const state = url.searchParams.get('state')
  if (!code || !state || !expected || state !== expected) return fail('auth')
  const { NEXT_PUBLIC_NAVER_CLIENT_ID: clientId, NAVER_CLIENT_SECRET: clientSecret, NEXT_PUBLIC_NAVER_REDIRECT_URI: redirectUri } = process.env
  if (!clientId || !clientSecret || !redirectUri) return fail('config')
  try {
    const siteId = await fetchSiteId()
    if (!siteId) return fail('site')
    const tokenParams = new URLSearchParams({ grant_type: 'authorization_code', client_id: clientId, client_secret: clientSecret, code, state, redirect_uri: redirectUri })
    const tokenResponse = await fetch('https://nid.naver.com/oauth2.0/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: tokenParams, cache: 'no-store' })
    const token = (await tokenResponse.json()) as { access_token?: string }
    if (!tokenResponse.ok || !token.access_token) return fail('auth')
    const authResponse = await fetch(`${apiBase}/oauth2/naver/token`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ accessToken: token.access_token, siteId }), cache: 'no-store' })
    if (!authResponse.ok) return fail('auth')
    const response = clear(NextResponse.redirect(new URL(next, request.url)))
    authResponse.headers.getSetCookie().forEach((cookie) => response.headers.append('set-cookie', cookie))
    return response
  } catch { return fail('auth') }
}
