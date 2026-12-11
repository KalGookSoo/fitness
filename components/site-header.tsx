import Link from 'next/link'
import { attachmentUrl, buildMenu, categoryHref, fetchSite, type MenuItem } from '../lib/site'

function MenuLink({ item, className }: { item: MenuItem; className: string }) {
  return <Link href={categoryHref(item)} className={className}>{item.name}</Link>
}

/** 사이트 이름과 카테고리 메뉴. 메뉴 그룹(NONE)은 하위 메뉴를 펼쳐 보여 준다. */
export async function SiteHeader() {
  const site = await fetchSite()
  const menu = buildMenu(site.categories)
  return (
    <header className="sticky top-0 z-30 border-b border-black/10 bg-[#ededeb]/90 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-6 px-5">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          {site.profileImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={attachmentUrl(site.profileImage)} alt="" className="size-9 rounded-lg object-cover" />
          ) : (
            <span className="flex size-9 items-center justify-center rounded-lg bg-[#f2b705] font-black">{site.name.slice(0, 1)}</span>
          )}
          <span className="text-lg font-black tracking-tight">{site.name}</span>
        </Link>

        <nav aria-label="사이트 메뉴" className="ml-auto hidden md:block">
          <ul className="flex items-center gap-1 text-sm font-semibold">
            {menu.map((item) => (
              <li key={item.id} className="group relative">
                {item.type === 'NONE' ? (
                  <>
                    <span className="flex cursor-default items-center gap-1 rounded-full px-3 py-2 group-hover:bg-black/5 group-focus-within:bg-black/5">
                      {item.name}<span aria-hidden="true" className="text-xs opacity-50">▾</span>
                    </span>
                    {item.children.length > 0 ? (
                      <ul className="invisible absolute left-0 top-full min-w-44 rounded-xl border border-black/10 bg-white p-1.5 opacity-0 shadow-lg transition group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                        {item.children.map((child) => (
                          <li key={child.id}><MenuLink item={child} className="block rounded-lg px-3 py-2 hover:bg-[#f2b705]/20" /></li>
                        ))}
                      </ul>
                    ) : null}
                  </>
                ) : (
                  <MenuLink item={item} className="block rounded-full px-3 py-2 hover:bg-black/5" />
                )}
              </li>
            ))}
          </ul>
        </nav>

        <details className="relative ml-auto md:hidden">
          <summary className="flex cursor-pointer list-none items-center rounded-full border border-black/15 px-4 py-2 text-sm font-semibold [&::-webkit-details-marker]:hidden">메뉴</summary>
          <nav aria-label="사이트 메뉴" className="absolute right-0 top-full mt-2 w-64 rounded-2xl border border-black/10 bg-white p-3 shadow-xl">
            <ul className="space-y-1 text-sm">
              {menu.map((item) => (
                <li key={item.id}>
                  {item.type === 'NONE' ? (
                    <>
                      <p className="px-3 pb-1 pt-3 text-xs font-bold text-black/45">{item.name}</p>
                      <ul>{item.children.map((child) => <li key={child.id}><MenuLink item={child} className="block rounded-lg px-3 py-2 font-semibold hover:bg-[#f2b705]/20" /></li>)}</ul>
                    </>
                  ) : (
                    <MenuLink item={item} className="block rounded-lg px-3 py-2 font-semibold hover:bg-[#f2b705]/20" />
                  )}
                </li>
              ))}
            </ul>
          </nav>
        </details>
      </div>
    </header>
  )
}
