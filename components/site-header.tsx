import Link from 'next/link'
import { fetchCurrentUser } from '../lib/auth'
import { attachmentUrl, buildMenu, categoryHref, fetchSite, type MenuItem } from '../lib/site'
import { NavGroup } from './nav-group'

function MenuLink({ item, className }: { item: MenuItem; className: string }) {
  return <Link href={categoryHref(item)} className={className}>{item.name}</Link>
}

/** 로그인 상태: 회원이면 내 정보·로그아웃, 아니면 로그인. */
async function AccountMenu({ siteId }: { siteId: string }) {
  const user = await fetchCurrentUser(siteId)
  if (!user) return <Link href="/sign-in" className="shrink-0 rounded-full bg-white/[0.06] px-3.5 py-1.5 text-[13px] font-medium hover:bg-white/10">로그인</Link>
  return (
    <div className="flex shrink-0 items-center gap-1 text-[13px]">
      <Link href="/me" className="max-w-32 truncate rounded-full px-3 py-1.5 text-muted hover:text-paper"><span className="sm:hidden">내 정보</span><span className="hidden sm:inline">{user.username}</span></Link>
      <form action="/auth/sign-out" method="post" className="hidden sm:block"><button className="rounded-full px-3 py-1.5 text-faint hover:text-paper">로그아웃</button></form>
    </div>
  )
}

function Brand({ name, image }: { name: string; image?: Parameters<typeof attachmentUrl>[0] | null }) {
  return (
    <Link href="/" className="flex min-w-0 items-center gap-2">
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={attachmentUrl(image)} alt="" className="size-7 shrink-0 rounded-lg object-cover" />
      ) : (
        <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-accent" />
      )}
      <span className="truncate text-[15px] font-semibold">{name}</span>
    </Link>
  )
}

/** 사이트 정보를 못 불러와도 페이지 전체가 깨지지 않도록 이름만 보이는 헤더. */
function FallbackHeader() {
  return (
    <header>
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center px-5"><Brand name="프리웨이트 연구소" /></div>
    </header>
  )
}

/** 사이트 이름과 카테고리 메뉴. 넓은 화면은 가로 메뉴, 좁은 화면은 메뉴 버튼. 메뉴 그룹(NONE)은 하위 메뉴를 펼친다. */
export async function SiteHeader() {
  const site = await fetchSite().catch(() => null)
  if (!site) return <FallbackHeader />
  const menu = buildMenu(site.categories)
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-ink/90 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center gap-6 px-5">
        <Brand name={site.name} image={site.profileImage} />

        <nav aria-label="사이트 메뉴" className="hidden lg:block">
          <ul className="flex items-center text-[13px]">
            {menu.map((item) => (
              item.type === 'NONE' ? (
                <NavGroup key={item.id} label={item.name}>
                  <ul className="card min-w-44 border border-line p-1.5 shadow-xl shadow-black/40">
                    {item.children.map((child) => (
                      <li key={child.id}><MenuLink item={child} className="block rounded-lg px-3 py-2 text-muted hover:bg-white/[0.06] hover:text-paper focus-visible:bg-white/[0.06] focus-visible:text-paper focus-visible:outline-none" /></li>
                    ))}
                  </ul>
                </NavGroup>
              ) : (
                <li key={item.id}><MenuLink item={item} className="block rounded-full px-3 py-1.5 text-muted hover:text-paper" /></li>
              )
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <AccountMenu siteId={site.id} />

          <details className="relative lg:hidden">
            <summary aria-label="메뉴" className="flex size-9 cursor-pointer list-none items-center justify-center rounded-full hover:bg-white/[0.06] [&::-webkit-details-marker]:hidden">
              <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M3.5 6h13M3.5 10h13M3.5 14h13" /></svg>
            </summary>
            <nav aria-label="사이트 메뉴" className="card absolute right-0 top-full mt-2 w-[min(17rem,calc(100vw-2.5rem))] border border-line p-2 shadow-xl shadow-black/50">
              <ul className="text-sm">
                {menu.map((item) => (
                  <li key={item.id}>
                    {item.type === 'NONE' ? (
                      <>
                        <p className="px-3 pb-1 pt-3 text-xs text-faint">{item.name}</p>
                        <ul>{item.children.map((child) => <li key={child.id}><MenuLink item={child} className="block rounded-lg px-3 py-2.5 hover:bg-white/[0.06]" /></li>)}</ul>
                      </>
                    ) : (
                      <MenuLink item={item} className="block rounded-lg px-3 py-2.5 hover:bg-white/[0.06]" />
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
