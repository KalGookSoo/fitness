/** 네이버 로그인 버튼(네이버 브랜드 가이드의 녹색 버튼과 N 로고). */
export function NaverLoginButton({ next = '/' }: { next?: string }) {
  return (
    <a
      href={`/auth/naver?next=${encodeURIComponent(next)}`}
      className="flex h-12 w-full items-center justify-center gap-3 rounded-full bg-[#03C75A] px-6 text-base font-semibold shadow-e2 active:translate-y-0.5 active:shadow-pressed text-white transition hover:bg-[#02b350]"
    >
      <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4 fill-white"><path d="M13.56 10.7 6.17 0H0v20h6.44V9.3L13.83 20H20V0h-6.44z" /></svg>
      네이버 로그인
    </a>
  )
}
