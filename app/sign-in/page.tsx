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
    <div className="w-full max-w-md border border-white/15 bg-[#111] p-7 sm:p-10">
      <p className="bracket font-mono text-[0.7rem] uppercase tracking-wider text-paper/45">Sign in</p>
      <h1 className="mt-5 font-display text-[clamp(2.4rem,10vw,3.25rem)] leading-[1]">반가워요,<br /><span className="text-accent">{site?.name ?? '프리웨이트 연구소'}</span></h1>
      <p className="mt-5 text-sm leading-6 text-paper/60">네이버 계정으로 간편하게 로그인하고 운동 기록과 질문, 후기를 나눠 보세요. 처음이면 로그인과 함께 회원 가입이 돼요.</p>
      {message ? <p role="alert" className="mt-6 border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-300">{message}</p> : null}
      <div className="mt-8"><NaverLoginButton next={next} /></div>
      <section className="mt-8 border-t border-white/12 pt-6 text-sm leading-6 text-paper/70">
        <h2 className="bracket font-mono text-[0.7rem] uppercase tracking-wider text-paper/45">네이버에서 받는 정보</h2>
        <p className="mt-3"><strong className="text-paper">이메일 주소</strong>만 받아요. 회원을 구분하고 계정을 만드는 데만 써요.</p>
        <p className="mt-3 text-xs text-paper/45">비밀번호는 받지 않아요. 자세한 내용은 <Link href="/privacy" className="underline">개인정보 처리방침</Link>을 확인해 주세요.</p>
      </section>
    </div>
  )
}

export default function SignInPage(props: PageProps) {
  return (
    <main className="flex flex-1 items-center justify-center px-5 py-16">
      <Suspense fallback={<div className="h-[32rem] w-full max-w-md animate-pulse bg-panel" />}>
        <SignIn {...props} />
      </Suspense>
    </main>
  )
}
