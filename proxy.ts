import { NextResponse, type NextRequest } from 'next/server'

/**
 * 액세스 토큰 쿠키가 만료돼 사라졌는데 리프레시 토큰이 남아 있으면 먼저 토큰을 갱신하고 돌아온다.
 * 화면 요청(GET)에만 적용한다.
 */
export function proxy(request: NextRequest) {
  if (request.method !== 'GET') return NextResponse.next()
  const { cookies, nextUrl } = request
  if (cookies.has('SEESAW_ACCESS_TOKEN') || !cookies.has('SEESAW_REFRESH_TOKEN')) return NextResponse.next()
  const target = new URL('/auth/refresh', request.url)
  target.searchParams.set('next', `${nextUrl.pathname}${nextUrl.search}`)
  return NextResponse.redirect(target)
}

export const config = {
  matcher: ['/((?!api/|auth/|oauth2/|sign-in|_next/|favicon.ico|icon.svg|apple-icon.png|opengraph-image.png|manifest.webmanifest|icons/).*)'],
}
