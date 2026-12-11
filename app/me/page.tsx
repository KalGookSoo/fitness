import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { Suspense } from 'react'
import { fetchCurrentUser } from '../../lib/auth'
import { fetchSite } from '../../lib/site'

export const metadata: Metadata = { title: '내 정보', robots: { index: false } }

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3.5 text-sm">
      <dt className="shrink-0 text-muted">{label}</dt>
      <dd className="min-w-0 break-all text-right font-medium">{value}</dd>
    </div>
  )
}

async function Me() {
  const site = await fetchSite()
  const user = await fetchCurrentUser(site.id)
  if (!user) redirect('/sign-in?next=/me')
  return (
    <div className="w-full max-w-md">
      <h1 className="text-[22px] font-semibold tracking-tight">내 정보</h1>
      <p className="mt-1 text-sm text-muted">네이버 로그인으로 받은 이메일로 만든 {site.name} 계정이에요.</p>
      <dl className="card mt-6 divide-y divide-line">
        <Row label="아이디" value={user.username} />
        <Row label="이메일" value={user.email ?? '-'} />
        <Row label="로그인 방식" value="네이버 로그인" />
      </dl>
      <form action="/auth/sign-out" method="post" className="mt-3">
        <button className="btn-secondary w-full">로그아웃</button>
      </form>
    </div>
  )
}

export default function MePage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 justify-center px-5 py-10">
      <Suspense fallback={<div className="card h-64 w-full max-w-md animate-pulse" />}>
        <Me />
      </Suspense>
    </main>
  )
}
