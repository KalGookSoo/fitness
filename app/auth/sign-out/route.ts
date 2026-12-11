import { NextResponse } from 'next/server'
import { ACCESS_COOKIE, REFRESH_COOKIE } from '../../../lib/auth'

/** 로그인 쿠키를 지우고 홈으로. JWT는 서버에 상태가 없어 쿠키를 지우는 것으로 로그아웃된다. */
export async function POST(request: Request) {
  const response = NextResponse.redirect(new URL('/', request.url), 303)
  for (const name of [ACCESS_COOKIE, REFRESH_COOKIE]) response.cookies.set(name, '', { path: '/', maxAge: 0 })
  return response
}
