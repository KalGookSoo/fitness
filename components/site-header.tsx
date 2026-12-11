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
  if (!user) return <Link href="/sign-in" className="btn-secondary btn-sm shrink-0">로그인</Link>
  return (
    <div className="flex shrink-0 items-center gap-2 text-sm">
      <Link href="/me" className="btn-secondary btn-sm max-w-40"><span className="truncate"><span className="md:hidden">내 정보</span><span className="hidden md:inline">{user.username}</span></span></Link>
      <form action="/auth/sign-out" method="post" className="hidden md:block"><button className="rounded-full px-2 py-2 text-xs text-faint hover:text-paper">로그아웃</button></form>
    </div>
  )
}

function Brand({ name, image }: { name: string; image?: Parameters<typeof attachmentUrl>[0] | null }) {
  return (
    <Link href="/" className="flex min-w-0 items-center gap-2">
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={attachmentUrl(image)} alt="" className="size-8 shrink-0 rounded-lg object-cover shadow-e1" />
      ) : (
        <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-card shadow-e1"><span className="size-2 rounded-full bg-accent shadow-[0_0_0.5rem_rgb(200_100_60/.6)]" /></span>
      )}
      <span className="truncate text-base font-semibold">{name}</span>
    </Link>
  )
}

/** 사이트 정보를 못 불러와도 페이지 전체가 깨지지 않도록 이름만 보이는 헤더. */
function FallbackHeader() {
  return (
    <header>
      <div className="page flex h-16 items-center"><Brand name="프리웨이트 연구소" /></div>
    </header>
  )
}

/** 사이트 이름과 카테고리 메뉴. 넓은 화면은 가로 메뉴, 좁은 화면은 메뉴 버튼. 메뉴 그룹(NONE)은 하위 메뉴를 펼친다. */
export async function SiteHeader() {
  const site = await fetchSite().catch(() => null)
  if (!site) return <FallbackHeader />
  const menu = buildMenu(site.categories)
  return (
    <header className="sticky top-0 z-30 bg-ink/95 shadow-[0_0.25rem_0.5rem_rgb(0_0_0/.35)] backdrop-blur">
      <div className="page flex h-16 items-center gap-4 md:gap-6">
        <Brand name={site.name} image={site.profileImage} />

        <nav aria-label="사이트 메뉴" className="hidden md:block">
          <ul className="inset flex items-center gap-1 rounded-full p-1 text-sm">
            {menu.map((item) => (
              item.type === 'NONE' ? (
                <NavGroup key={item.id} label={item.name}>
                  <ul className="card min-w-48 p-2 shadow-e3">
                    {item.children.map((child) => (
                      <li key={child.id}><MenuLink item={child} className="block rounded-lg px-3 py-2 text-muted hover:bg-card-hover hover:text-paper focus-visible:bg-card-hover focus-visible:text-paper focus-visible:outline-none" /></li>
                    ))}
                  </ul>
                </NavGroup>
              ) : (
                <li key={item.id}><MenuLink item={item} className="block rounded-full px-4 py-2 text-muted transition hover:bg-card hover:text-paper hover:shadow-e1" /></li>
              )
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <AccountMenu siteId={site.id} />

          <details className="relative md:hidden">
            <summary aria-label="메뉴" className="icon-btn list-none [&::-webkit-details-marker]:hidden">
              <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M4 6h12M4 10h12M4 14h12" /></svg>
            </summary>
            <nav aria-label="사이트 메뉴" className="card absolute right-0 top-full mt-3 w-[min(18rem,calc(100vw-2rem))] p-2 shadow-e4">
              <ul className="text-sm">
                {menu.map((item) => (
                  <li key={item.id}>
                    {item.type === 'NONE' ? (
                      <>
                        <p className="eyebrow px-3 pb-1 pt-3">{item.name}</p>
                        <ul>{item.children.map((child) => <li key={child.id}><MenuLink item={child} className="block rounded-lg px-3 py-3 hover:bg-card-hover active:bg-pressed active:shadow-pressed" /></li>)}</ul>
                      </>
                    ) : (
                      <MenuLink item={item} className="block rounded-lg px-3 py-3 hover:bg-card-hover active:bg-pressed active:shadow-pressed" />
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
