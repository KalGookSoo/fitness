import Link from 'next/link'
import { fetchCurrentUser } from '../lib/auth'
import { attachmentUrl, buildMenu, categoryHref, fetchSite, type MenuItem } from '../lib/site'

function MenuLink({ item, className }: { item: MenuItem; className: string }) {
  return <Link href={categoryHref(item)} className={className}>{item.name}</Link>
}

/** 사이트 이름을 압축형 굵은 글꼴로, 마지막 낱말만 강조색으로 쓴다. 예: 프리웨이트 [연구소] */
export function Wordmark({ name, className = '' }: { name: string; className?: string }) {
  const cut = name.lastIndexOf(' ')
  return (
    <span className={`font-display leading-none ${className}`}>
      {cut > 0 ? <>{name.slice(0, cut)}<span className="text-accent">{name.slice(cut)}</span></> : name}
    </span>
  )
}

/** 로그인 상태: 회원이면 내 정보·로그아웃, 아니면 로그인. */
async function AccountMenu({ siteId }: { siteId: string }) {
  const user = await fetchCurrentUser(siteId)
  if (!user) return <Link href="/sign-in" className="shrink-0 font-mono text-xs font-medium uppercase tracking-wider text-accent hover:text-paper">로그인 [+]</Link>
  return (
    <div className="flex shrink-0 items-center gap-3 font-mono text-xs uppercase tracking-wider">
      <Link href="/me" className="text-accent hover:text-paper sm:hidden">내 정보</Link>
      <Link href="/me" className="hidden max-w-36 truncate text-paper/80 hover:text-accent sm:block">{user.username}</Link>
      <form action="/auth/sign-out" method="post" className="hidden sm:block"><button className="uppercase text-paper/50 hover:text-accent">로그아웃</button></form>
    </div>
  )
}

/** 사이트 정보를 못 불러와도 페이지 전체가 깨지지 않도록 이름만 보이는 헤더. */
function FallbackHeader() {
  return (
    <header className="border-b border-white/10">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center px-5"><Link href="/"><Wordmark name="프리웨이트 연구소" className="text-xl" /></Link></div>
    </header>
  )
}

/** 사이트 이름과 카테고리 메뉴. 넓은 화면은 가운데 캡슐형 메뉴, 좁은 화면은 [ 메뉴 ] 펼침. 메뉴 그룹(NONE)은 하위 메뉴를 펼친다. */
export async function SiteHeader() {
  const site = await fetchSite().catch(() => null)
  if (!site) return <FallbackHeader />
  const menu = buildMenu(site.categories)
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-ink/85 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-4 px-5">
        <Link href="/" className="flex min-w-0 items-center gap-2.5">
          {site.profileImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={attachmentUrl(site.profileImage)} alt="" className="size-8 shrink-0 object-cover" />
          ) : null}
          <Wordmark name={site.name} className="truncate text-[1.35rem]" />
        </Link>

        <nav aria-label="사이트 메뉴" className="mx-auto hidden lg:block">
          <ul className="flex items-center gap-0.5 rounded-full border border-white/15 bg-white/[0.04] p-1 text-[0.8125rem] font-medium">
            {menu.map((item) => (
              <li key={item.id} className="group relative">
                {item.type === 'NONE' ? (
                  <>
                    <span className="flex cursor-default items-center gap-1 rounded-full px-3.5 py-1.5 text-paper/80 group-hover:bg-white/10 group-focus-within:bg-white/10">
                      {item.name}<span aria-hidden="true" className="font-mono text-[0.65rem] text-paper/40">+</span>
                    </span>
                    {item.children.length > 0 ? (
                      <ul className="invisible absolute left-1/2 top-full mt-2 min-w-48 -translate-x-1/2 border border-white/15 bg-[#111] p-1 opacity-0 transition group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                        {item.children.map((child) => (
                          <li key={child.id}><MenuLink item={child} className="block px-3 py-2.5 text-paper/80 hover:bg-accent hover:text-ink" /></li>
                        ))}
                      </ul>
                    ) : null}
                  </>
                ) : (
                  <MenuLink item={item} className="block rounded-full px-3.5 py-1.5 text-paper/80 hover:bg-white/10 hover:text-paper" />
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-4 lg:ml-0">
          <AccountMenu siteId={site.id} />

          <details className="relative lg:hidden">
            <summary className="flex cursor-pointer list-none items-center font-mono text-xs uppercase tracking-wider text-paper [&::-webkit-details-marker]:hidden">[ 메뉴 ]</summary>
            <nav aria-label="사이트 메뉴" className="absolute right-0 top-full mt-4 w-[min(18rem,calc(100vw-2.5rem))] border border-white/15 bg-[#111] p-2">
              <ul className="text-sm">
                {menu.map((item) => (
                  <li key={item.id}>
                    {item.type === 'NONE' ? (
                      <>
                        <p className="bracket px-3 pb-1 pt-3 font-mono text-[0.7rem] uppercase text-paper/40">{item.name}</p>
                        <ul>{item.children.map((child) => <li key={child.id}><MenuLink item={child} className="block px-3 py-2.5 font-medium hover:bg-accent hover:text-ink" /></li>)}</ul>
                      </>
                    ) : (
                      <MenuLink item={item} className="block px-3 py-2.5 font-medium hover:bg-accent hover:text-ink" />
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          </details>
        </div>
      </div>
    </header>
  )
}
