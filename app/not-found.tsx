import Link from 'next/link'

/** 없는 페이지: 사이트 테마에 맞춘 안내 */
export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-5 py-24 text-center">
      <p className="chip-muted">404</p>
      <h1 className="mt-3 text-[22px] font-semibold tracking-tight">페이지를 찾을 수 없어요</h1>
      <p className="mt-1 text-sm text-muted">주소가 바뀌었거나 삭제된 페이지일 수 있어요.</p>
      <Link href="/" className="btn-secondary mt-6">홈으로</Link>
    </main>
  )
}
