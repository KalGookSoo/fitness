'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * 상단 캡슐 메뉴의 메뉴 그룹. 마우스는 hover로, 터치·클릭·키보드는 버튼으로 하위 메뉴를 연다.
 * 바깥을 누르거나 Esc를 누르거나 하위 메뉴를 고르면 닫는다.
 */
export function NavGroup({ label, children }: { label: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLLIElement>(null)
  useEffect(() => {
    if (!open) return
    const close = (event: Event) => { if (!ref.current?.contains(event.target as Node)) setOpen(false) }
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false) }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', escape)
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', escape) }
  }, [open])
  return (
    <li ref={ref} className="group relative">
      <button type="button" aria-haspopup="true" aria-expanded={open} onClick={() => setOpen((value) => !value)} className={`flex items-center gap-1 rounded-full px-4 py-2 text-muted transition group-hover:bg-card group-hover:text-paper group-hover:shadow-e1 group-focus-within:text-paper${open ? ' bg-card text-paper shadow-e1' : ''}`}>
        {label}<svg aria-hidden="true" viewBox="0 0 12 12" className="size-3 opacity-60" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="m3 4.5 3 3 3-3" /></svg>
      </button>
      {/* 바깥 div의 pt-3이 메뉴와 하위 메뉴 사이를 메워, 마우스를 옮기는 동안 hover가 풀리지 않는다 */}
      <div onClick={() => { setOpen(false); (document.activeElement as HTMLElement | null)?.blur() }} className={`absolute left-0 top-full z-10 pt-3 transition-[opacity,visibility] duration-150 ${open ? 'visible opacity-100' : 'invisible opacity-0 delay-150 group-hover:visible group-hover:opacity-100 group-hover:delay-0 group-focus-within:visible group-focus-within:opacity-100 group-focus-within:delay-0'}`}>
        {children}
      </div>
    </li>
  )
}
