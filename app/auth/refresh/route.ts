import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { ACCESS_COOKIE, REFRESH_COOKIE, fetchSiteId, readClaims, safeNext } from '../../../lib/auth'
import { apiBase } from '../../../lib/config'

/** 액세스 토큰이 만료되면 리프레시 토큰으로 새로 받고 원래 보던 화면으로 돌아간다. */
export async function GET(request: Request) {
  const next = safeNext(new URL(request.url).searchParams.get('next'))
  const fail = () => {
    const response = NextResponse.redirect(new URL(`/sign-in?error=session&next=${encodeURIComponent(next)}`, request.url))
    for (const name of [ACCESS_COOKIE, REFRESH_COOKIE]) response.cookies.set(name, '', { path: '/', maxAge: 0 })
    return response
  }
  const refreshToken = (await cookies()).get(REFRESH_COOKIE)?.value
  const claims = readClaims(refreshToken)
  if (!refreshToken || claims?.purpose !== 'WEB') return fail()
  try {
    const siteId = await fetchSiteId()
    if (!siteId || claims.siteId !== siteId) return fail()
    const upstream = await fetch(`${apiBase}/token/refresh`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refreshToken }), cache: 'no-store' })
    if (!upstream.ok) return fail()
    const response = NextResponse.redirect(new URL(next, request.url))
    upstream.headers.getSetCookie().forEach((cookie) => response.headers.append('set-cookie', cookie))
    return response
  } catch { return fail() }
}
