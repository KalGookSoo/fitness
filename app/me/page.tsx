import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { Suspense } from 'react'
import { fetchCurrentUser } from '../../lib/auth'
import { fetchSite } from '../../lib/site'

export const metadata: Metadata = { title: '내 정보', robots: { index: false } }

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 border-b border-black/10 py-4 last:border-b-0 sm:flex-row sm:items-center">
      <dt className="w-28 shrink-0 text-sm font-semibold text-black/50">{label}</dt>
      <dd className="font-semibold break-all">{value}</dd>
    </div>
  )
}

async function Me() {
  const site = await fetchSite()
  const user = await fetchCurrentUser(site.id)
  if (!user) redirect('/sign-in?next=/me')
  return (
    <div className="w-full max-w-xl">
      <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#9a7300]">My page</p>
      <h1 className="mt-3 text-3xl font-black tracking-tight">내 정보</h1>
      <p className="mt-2 text-sm text-black/60">네이버 로그인으로 받은 이메일로 만든 {site.name} 계정이에요.</p>
      <dl className="mt-8 rounded-3xl border border-black/10 bg-white px-6 sm:px-8">
        <Row label="아이디" value={user.username} />
        <Row label="이메일" value={user.email ?? '-'} />
        <Row label="로그인 방식" value="네이버 로그인" />
      </dl>
      <form action="/auth/sign-out" method="post" className="mt-6">
        <button className="rounded-full border border-black/20 px-6 py-3 text-sm font-bold hover:bg-black/5">로그아웃</button>
      </form>
    </div>
  )
}

export default function MePage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 justify-center px-5 py-14">
      <Suspense fallback={<div className="h-96 w-full max-w-xl animate-pulse rounded-3xl bg-white" />}>
        <Me />
      </Suspense>
    </main>
  )
}
