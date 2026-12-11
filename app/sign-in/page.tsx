import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Suspense } from 'react'
import { NaverLoginButton } from '../../components/naver-login-button'
import { fetchCurrentUser, safeNext, signInErrors } from '../../lib/auth'
import { fetchSite } from '../../lib/site'

export const metadata: Metadata = { title: '로그인', robots: { index: false } }

type PageProps = { searchParams: Promise<{ next?: string; error?: string }> }

async function SignIn({ searchParams }: PageProps) {
  const { next: rawNext, error } = await searchParams
  const next = safeNext(rawNext)
  const site = await fetchSite().catch(() => null)
  if (site && !error && (await fetchCurrentUser(site.id))) redirect(next)
  const message = error ? signInErrors[error] ?? signInErrors.auth : null
  return (
    <div className="card w-full max-w-sm p-6 sm:p-8">
      <h1 className="text-[22px] font-semibold tracking-tight">로그인</h1>
      <p className="mt-2 text-sm leading-6 text-muted">네이버 계정으로 간편하게 로그인하고 운동 기록과 질문, 후기를 나눠 보세요. 처음이면 로그인과 함께 회원 가입이 돼요.</p>
      {message ? <p role="alert" className="alert-error mt-5">{message}</p> : null}
      <div className="mt-6"><NaverLoginButton next={next} /></div>
      <section className="mt-6 border-t border-line pt-5 text-[13px] leading-6 text-muted">
        <h2 className="font-medium text-paper">네이버에서 받는 정보</h2>
        <p className="mt-1"><strong className="font-medium text-paper">이메일 주소</strong>만 받아요. 회원을 구분하고 계정을 만드는 데만 써요.</p>
        <p className="mt-2 text-xs text-faint">비밀번호는 받지 않아요. 자세한 내용은 <Link href="/privacy" className="underline">개인정보 처리방침</Link>을 확인해 주세요.</p>
      </section>
    </div>
  )
}

export default function SignInPage(props: PageProps) {
  return (
    <main className="flex flex-1 items-center justify-center px-5 py-16">
      <Suspense fallback={<div className="card h-96 w-full max-w-sm animate-pulse" />}>
        <SignIn {...props} />
      </Suspense>
    </main>
  )
}
