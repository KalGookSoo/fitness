/*
 * 정적 페이지 스크립트 블록 처리 — ss-blocks v1
 * 게시 HTML의 data-block 자리표시와 data-viewer 이미지를 브라우저에서 동작하게 바꾼다.
 * 프레임워크에 의존하지 않는 DOM 코드라 seesaw-web-v2, review, fitness에 같은 내용으로 복사해 둔다.
 */

const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;

/** 썸네일 링크를 누르면 그 자리에서 유튜브 플레이어를 연다(처음부터 iframe을 넣지 않아 페이지가 가볍다). */
function playVideo(block: HTMLElement): boolean {
  const videoId = block.dataset.videoId ?? '';
  if (!YOUTUBE_ID.test(videoId)) return false;
  const frame = document.createElement('iframe');
  frame.src = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`;
  frame.title = '유튜브 동영상';
  frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
  frame.allowFullscreen = true;
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  block.replaceChildren(frame);
  return true;
}

/** 이미지를 화면 가득 보여 준다. Esc, 닫기 버튼, 바깥 영역 클릭으로 닫는다. */
function openLightbox(image: HTMLImageElement) {
  const returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const overlay = document.createElement('div');
  overlay.className = 'ss-lightbox';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', image.alt || '이미지 크게 보기');
  const large = document.createElement('img');
  large.src = image.currentSrc || image.src;
  large.alt = image.alt;
  const close = document.createElement('button');
  close.type = 'button';
  close.setAttribute('aria-label', '닫기');
  close.textContent = '×';
  overlay.append(large, close);

  const previousOverflow = document.body.style.overflow;
  const dismiss = () => {
    document.removeEventListener('keydown', onKeyDown);
    overlay.remove();
    document.body.style.overflow = previousOverflow;
    returnFocus?.focus();
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') dismiss();
    if (event.key === 'Tab') {
      event.preventDefault();
      close.focus();
    }
  };
  overlay.addEventListener('click', (event) => {
    if (event.target !== large) dismiss();
  });
  document.addEventListener('keydown', onKeyDown);
  document.body.style.overflow = 'hidden';
  document.body.append(overlay);
  close.focus();
}

/** 크게 보기를 켠 블록 안의 이미지인지 확인한다. 링크가 걸린 이미지는 링크가 우선이다. */
function viewerImage(target: EventTarget | null): HTMLImageElement | null {
  if (!(target instanceof HTMLImageElement)) return null;
  if (target.closest('a')) return null;
  return target.closest('[data-viewer="true"]') ? target : null;
}

const SLIDE_INTERVAL = 5000;

/** 가로 스크롤 슬라이드에 이전·다음 버튼, 위치 표시, 자동 넘김을 붙인다. */
function enhanceSlide(block: HTMLElement): () => void {
  const track = block.querySelector<HTMLElement>('.ss-slide-track');
  const slides = track ? Array.from(track.querySelectorAll<HTMLElement>('.ss-slide-item')) : [];
  if (!track || slides.length < 2) return () => {};

  const current = () => Math.round(track.scrollLeft / Math.max(track.clientWidth, 1));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const go = (index: number) => {
    const next = (index + slides.length) % slides.length;
    track.scrollTo({ left: next * track.clientWidth, behavior: reduceMotion ? 'auto' : 'smooth' });
  };
  const button = (label: string, text: string, className: string, onClick: () => void) => {
    const element = document.createElement('button');
    element.type = 'button';
    element.className = className;
    element.setAttribute('aria-label', label);
    element.textContent = text;
    element.addEventListener('click', onClick);
    return element;
  };
  block.setAttribute('role', 'region');
  block.setAttribute('aria-roledescription', '슬라이드');
  const prev = button('이전 이미지', '‹', 'ss-slide-nav ss-slide-nav--prev', () => go(current() - 1));
  const next = button('다음 이미지', '›', 'ss-slide-nav ss-slide-nav--next', () => go(current() + 1));
  const dots = document.createElement('div');
  dots.className = 'ss-slide-dots';
  const dotButtons = slides.map((_, index) => button(`${index + 1}번째 이미지`, '', 'ss-slide-dot', () => go(index)));
  dots.append(...dotButtons);
  block.append(prev, next, dots);

  const markCurrent = () => {
    const index = current();
    dotButtons.forEach((dot, i) => dot.setAttribute('aria-current', String(i === index)));
  };
  markCurrent();
  track.addEventListener('scroll', markCurrent, { passive: true });

  // 자동 넘김은 마우스를 올리거나 포커스가 있거나 화면 밖이면 멈춘다.
  let paused = false;
  let visible = true;
  const pause = () => { paused = true; };
  const resume = () => { paused = false; };
  const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
  observer.observe(block);
  block.addEventListener('mouseenter', pause);
  block.addEventListener('mouseleave', resume);
  block.addEventListener('focusin', pause);
  block.addEventListener('focusout', resume);
  const timer = block.dataset.autoplay === 'true' && !reduceMotion
    ? window.setInterval(() => { if (!paused && visible && !document.hidden) go(current() + 1); }, SLIDE_INTERVAL)
    : undefined;

  return () => {
    window.clearInterval(timer);
    observer.disconnect();
    track.removeEventListener('scroll', markCurrent);
    prev.remove();
    next.remove();
    dots.remove();
  };
}

type NaverMaps = {
  LatLng: new (latitude: number, longitude: number) => unknown;
  Map: new (element: HTMLElement, options: { center: unknown; zoom: number }) => { destroy: () => void };
  Marker: new (options: { position: unknown; map: unknown }) => unknown;
};

let naverMapsLoading: Promise<NaverMaps> | undefined;

function loadNaverMaps(clientId: string): Promise<NaverMaps> {
  const existing = (window as { naver?: { maps?: NaverMaps } }).naver?.maps;
  if (existing?.Map) return Promise.resolve(existing);
  naverMapsLoading ??= new Promise<NaverMaps>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = `https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=${encodeURIComponent(clientId)}`;
    script.onload = () => {
      const maps = (window as { naver?: { maps?: NaverMaps } }).naver?.maps;
      if (maps?.Map) resolve(maps);
      else reject(new Error('naver maps unavailable'));
    };
    script.onerror = () => reject(new Error('naver maps unavailable'));
    document.head.append(script);
  }).catch((error: unknown) => {
    naverMapsLoading = undefined;
    throw error;
  });
  return naverMapsLoading;
}

const COORDINATE = /^-?\d{1,3}(\.\d{1,10})?$/;

/** 지도 블록 위에 네이버 지도를 그린다. 실패하면 링크 카드만 남는다. */
function enhanceMap(block: HTMLElement, clientId: string): () => void {
  const { lat, lng } = block.dataset;
  if (!lat || !lng || !COORDINATE.test(lat) || !COORDINATE.test(lng)) return () => {};
  const frame = document.createElement('div');
  frame.className = 'ss-map-frame';
  frame.setAttribute('aria-label', `${block.dataset.name || block.dataset.address || '장소'} 지도`);
  let map: { destroy: () => void } | undefined;
  let cancelled = false;
  loadNaverMaps(clientId)
    .then((maps) => {
      if (cancelled) return;
      block.prepend(frame);
      const position = new maps.LatLng(Number(lat), Number(lng));
      map = new maps.Map(frame, { center: position, zoom: 16 });
      new maps.Marker({ position, map });
    })
    .catch(() => frame.remove());
  return () => {
    cancelled = true;
    map?.destroy();
    frame.remove();
  };
}

export type EnhanceStaticPageOptions = Readonly<{
  /** 네이버 지도 Client ID. 없으면 지도 블록은 지도 서비스 링크로만 보인다. */
  naverMapsClientId?: string;
}>;

/** root 안의 스크립트 블록을 활성화하고, 정리 함수를 돌려준다. */
export function enhanceStaticPage(root: HTMLElement, options: EnhanceStaticPageOptions = {}): () => void {
  const cleanups = [
    ...Array.from(root.querySelectorAll<HTMLElement>('[data-block="slide"]')).map(enhanceSlide),
    ...(options.naverMapsClientId
      ? Array.from(root.querySelectorAll<HTMLElement>('[data-block="map"]')).map((block) => enhanceMap(block, options.naverMapsClientId!))
      : [])
  ];
  const onClick = (event: MouseEvent) => {
    const target = event.target instanceof Element ? event.target : null;
    const video = target?.closest<HTMLElement>('[data-block="video"]');
    if (video && root.contains(video) && target?.closest('a') && playVideo(video)) {
      event.preventDefault();
      return;
    }
    const image = viewerImage(event.target);
    if (image) openLightbox(image);
  };
  root.addEventListener('click', onClick);
  return () => {
    root.removeEventListener('click', onClick);
    cleanups.forEach((cleanup) => cleanup());
  };
}
