import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Suspense } from 'react'
import { InquiryForm } from '../../components/inquiry-form'
import { fetchCurrentUser } from '../../lib/auth'
import { fetchSite } from '../../lib/site'

export const metadata: Metadata = { title: '1:1 문의', robots: { index: false } }

async function Inquiry() {
  const site = await fetchSite()
  const user = await fetchCurrentUser(site.id)
  if (!user) redirect('/sign-in?next=/inquiry')
  return (
    <>
      <h1 className="mt-4 text-2xl font-semibold tracking-tight">1:1 문의</h1>
      <p className="mt-1 text-sm text-muted">문의 내용은 운영진만 볼 수 있어요. 답변은 {user.email ? <span className="break-all">{user.email}</span> : '가입한 이메일'}로 보내 드려요.</p>
      <InquiryForm siteId={site.id} />
    </>
  )
}

export default function InquiryPage() {
  return (
    <main className="page-narrow flex-1 pb-16 pt-6 md:pt-10">
      <Link href="/" className="inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-paper">← 홈</Link>
      <Suspense fallback={<p className="py-16 text-center text-sm text-muted" role="status">불러오는 중입니다.</p>}>
        <Inquiry />
      </Suspense>
    </main>
  )
}
