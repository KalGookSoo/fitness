'use client';

import { useEffect, useRef } from 'react';

import { enhanceStaticPage } from './enhance-static-page';

const naverMapsClientId = process.env.NEXT_PUBLIC_NAVER_MAPS_CLIENT_ID;

type StaticPageEnhancerProps = Readonly<{
  className: string;
  /** 서버에서 정제를 마친 HTML */
  html: string;
}>;

/** 정제한 게시 HTML을 넣고 동영상·크게 보기·슬라이드·지도 같은 스크립트 블록을 활성화한다. */
export function StaticPageEnhancer({ className, html }: StaticPageEnhancerProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => (ref.current ? enhanceStaticPage(ref.current, { naverMapsClientId }) : undefined), [html]);
  return <div ref={ref} className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}
