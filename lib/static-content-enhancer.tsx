'use client'

import { useEffect, useRef } from 'react'
import { enhanceStaticContent } from './static-content-enhance'

/** 정적 컨텐츠 블록(슬라이드, 동영상, 크게 보기 등)에 브라우저 동작을 붙인다. */
export function StaticContentEnhancer({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => (ref.current ? enhanceStaticContent(ref.current) : undefined), [])
  return <div ref={ref} className={className}>{children}</div>
}
