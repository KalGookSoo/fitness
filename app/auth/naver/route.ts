import { randomBytes } from 'node:crypto'
import { NextResponse } from 'next/server'
import { NEXT_COOKIE, STATE_COOKIE, safeNext } from '../../../lib/auth'

/** 네이버 로그인 화면으로 보낸다. state는 콜백에서 위조 요청을 막는 데 쓴다. */
export async function GET(request: Request) {
  const url = new URL(request.url)
  const clientId = process.env.NEXT_PUBLIC_NAVER_CLIENT_ID
  const redirectUri = process.env.NEXT_PUBLIC_NAVER_REDIRECT_URI
  if (!clientId || !redirectUri || !process.env.NAVER_CLIENT_SECRET) return NextResponse.redirect(new URL('/sign-in?error=config', request.url))
  const state = randomBytes(32).toString('hex')
  const params = new URLSearchParams({ response_type: 'code', client_id: clientId, redirect_uri: redirectUri, state })
  const response = NextResponse.redirect(`https://nid.naver.com/oauth2.0/authorize?${params}`)
  const options = { httpOnly: true, secure: url.protocol === 'https:', sameSite: 'lax' as const, path: '/', maxAge: 600 }
  response.cookies.set(STATE_COOKIE, state, options)
  response.cookies.set(NEXT_COOKIE, safeNext(url.searchParams.get('next')), options)
  return response
}
