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
    <div className="w-full max-w-md rounded-3xl border border-black/10 bg-white p-8 shadow-sm sm:p-10">
      <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#9a7300]">Sign in</p>
      <h1 className="mt-3 text-3xl font-black tracking-tight">{site?.name ?? '프리웨이트 연구소'}에 오신 걸 환영해요</h1>
      <p className="mt-3 text-sm leading-6 text-black/60">네이버 계정으로 간편하게 로그인하고 운동 기록과 질문, 후기를 나눠 보세요. 처음이면 로그인과 함께 회원 가입이 돼요.</p>
      {message ? <p role="alert" className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{message}</p> : null}
      <div className="mt-8"><NaverLoginButton next={next} /></div>
      <section className="mt-8 rounded-2xl bg-[#ededeb] p-5 text-sm leading-6 text-black/70">
        <h2 className="font-bold text-black">네이버에서 받는 정보</h2>
        <ul className="mt-2 list-disc pl-5">
          <li><strong>이메일 주소</strong>: 회원을 구분하고 계정을 만드는 데 써요.</li>
          <li><strong>이름</strong>: 회원 정보에 저장해요.</li>
        </ul>
        <p className="mt-3 text-xs text-black/50">비밀번호는 받지 않아요. 자세한 내용은 <Link href="/privacy" className="underline">개인정보 처리방침</Link>을 확인해 주세요.</p>
      </section>
    </div>
  )
}

export default function SignInPage(props: PageProps) {
  return (
    <main className="flex flex-1 items-center justify-center px-5 py-16">
      <Suspense fallback={<div className="h-[32rem] w-full max-w-md animate-pulse rounded-3xl bg-white" />}>
        <SignIn {...props} />
      </Suspense>
    </main>
  )
}
