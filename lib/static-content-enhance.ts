import { enhanceMapBlocks } from './naver-map-blocks'

/**
 * 정적 컨텐츠 블록에 동작을 붙인다: 맨 위로 버튼, 유튜브 재생, 슬라이드, 이미지 크게 보기, 표 크게 보기.
 * 지도 블록은 NEXT_PUBLIC_NAVER_MAPS_CLIENT_ID가 있으면 네이버 지도를 그린다.
 * seesaw-web-v2, review, fitness가 같은 사본을 쓴다. 반환한 함수를 부르면 붙인 것을 모두 되돌린다.
 */
export function enhanceStaticContent(root: HTMLElement, options: { pageHref?: (categoryId: string) => string } = {}): () => void {
  const cleanups: Array<() => void> = []
  const on = <K extends keyof HTMLElementEventMap>(element: HTMLElement | Document, type: K, listener: (event: HTMLElementEventMap[K]) => void) => {
    element.addEventListener(type, listener as EventListener)
    cleanups.push(() => element.removeEventListener(type, listener as EventListener))
  }

  root.querySelectorAll<HTMLAnchorElement>('a[data-action="top"]').forEach((link) => on(link, 'click', (event) => {
    event.preventDefault()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }))

  if (options.pageHref) {
    root.querySelectorAll<HTMLAnchorElement>('a[data-action="page"][data-category-id]').forEach((link) => {
      const original = link.getAttribute('href')
      link.setAttribute('href', options.pageHref!(link.dataset.categoryId ?? ''))
      cleanups.push(() => { if (original !== null) link.setAttribute('href', original) })
    })
  }

  root.querySelectorAll<HTMLElement>('.ss-video[data-youtube]').forEach((block) => {
    const id = block.dataset.youtube ?? ''
    const link = block.querySelector<HTMLAnchorElement>('.ss-video-link')
    if (!link || !/^[A-Za-z0-9_-]{11}$/.test(id)) return
    on(link, 'click', (event) => {
      event.preventDefault()
      const frame = document.createElement('iframe')
      frame.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`
      frame.title = link.querySelector('img')?.alt || '동영상'
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'
      frame.allowFullscreen = true
      link.replaceWith(frame)
      cleanups.push(() => frame.replaceWith(link))
    })
  })

  root.querySelectorAll<HTMLElement>('.ss-slide').forEach((slide) => cleanups.push(enhanceSlide(slide)))

  root.querySelectorAll<HTMLElement>('.ss-gallery[data-viewer="true"]').forEach((gallery) => {
    const images = Array.from(gallery.querySelectorAll<HTMLImageElement>('.ss-gallery-item img'))
    images.forEach((image, index) => on(image, 'click', () => cleanups.push(openViewer(images, index))))
  })

  root.querySelectorAll<HTMLElement>('.ss-table[data-zoom="true"]').forEach((table) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'ss-table-zoom'
    button.textContent = '크게 보기'
    table.prepend(button)
    on(button, 'click', () => { button.textContent = table.classList.toggle('is-zoomed') ? '닫기' : '크게 보기' })
    cleanups.push(() => { button.remove(); table.classList.remove('is-zoomed') })
  })

  cleanups.push(enhanceMapBlocks(root, process.env.NEXT_PUBLIC_NAVER_MAPS_CLIENT_ID))

  return () => { cleanups.reverse().forEach((cleanup) => cleanup()) }
}

function button(label: string, text: string, onClick: () => void) {
  const element = document.createElement('button')
  element.type = 'button'
  element.setAttribute('aria-label', label)
  element.textContent = text
  element.addEventListener('click', onClick)
  return element
}

function enhanceSlide(slide: HTMLElement): () => void {
  const items = Array.from(slide.querySelectorAll<HTMLElement>(':scope > .ss-slide-item'))
  if (items.length < 2) return () => undefined
  const track = document.createElement('div')
  track.className = 'ss-slide-track'
  items.forEach((item) => track.appendChild(item))
  slide.appendChild(track)
  slide.classList.add('is-enhanced')

  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  const seconds = Math.min(3, Math.max(0.5, Number(slide.dataset.interval) || 3))
  let playing = slide.dataset.autoplay !== 'false' && !reduced
  let index = 0
  let timer: ReturnType<typeof setInterval> | undefined

  const controls = document.createElement('div')
  controls.className = 'ss-slide-controls'
  const dots = document.createElement('div')
  dots.className = 'ss-slide-dots'
  const dotButtons = items.map((_, position) => button(`${position + 1}번째 슬라이드`, '', () => { show(position); restart() }))
  dotButtons.forEach((dot) => dots.appendChild(dot))
  const play = button('', '', () => { playing = !playing; restart() })
  controls.append(button('이전 슬라이드', '‹', () => { show(index - 1); restart() }), dots, button('다음 슬라이드', '›', () => { show(index + 1); restart() }), play)
  slide.after(controls)

  function show(next: number) {
    index = (next + items.length) % items.length
    track.style.transform = `translateX(-${index * 100}%)`
    items.forEach((item, position) => {
      item.classList.toggle('is-active', position === index)
      item.setAttribute('aria-hidden', String(position !== index))
    })
    dotButtons.forEach((dot, position) => dot.setAttribute('aria-current', String(position === index)))
  }
  function restart() {
    if (timer) clearInterval(timer)
    timer = playing ? setInterval(() => show(index + 1), seconds * 1000) : undefined
    play.textContent = playing ? '❚❚' : '▶'
    play.setAttribute('aria-label', playing ? '슬라이드 멈춤' : '슬라이드 재생')
  }
  show(0)
  restart()

  return () => {
    if (timer) clearInterval(timer)
    controls.remove()
    items.forEach((item) => { item.classList.remove('is-active'); item.removeAttribute('aria-hidden'); slide.appendChild(item) })
    track.remove()
    slide.classList.remove('is-enhanced')
  }
}

function openViewer(images: HTMLImageElement[], start: number): () => void {
  let index = start
  const previousFocus = document.activeElement as HTMLElement | null
  const viewer = document.createElement('div')
  viewer.className = 'ss-viewer'
  viewer.setAttribute('role', 'dialog')
  viewer.setAttribute('aria-modal', 'true')
  viewer.setAttribute('aria-label', '이미지 크게 보기')
  const bar = document.createElement('div')
  bar.className = 'ss-viewer-bar'
  const counter = document.createElement('span')
  const close = button('닫기', '✕', () => cleanup())
  bar.append(counter, close)
  const image = document.createElement('img')
  const nav = document.createElement('div')
  nav.className = 'ss-viewer-nav'
  nav.append(button('이전 이미지', '‹', () => show(index - 1)), button('다음 이미지', '›', () => show(index + 1)))
  viewer.append(bar, image)
  if (images.length > 1) viewer.append(nav)
  viewer.addEventListener('click', (event) => { if (event.target === viewer) cleanup() })

  function show(next: number) {
    index = (next + images.length) % images.length
    image.src = images[index].currentSrc || images[index].src
    image.alt = images[index].alt
    counter.textContent = `${index + 1} / ${images.length}`
  }
  function onKey(event: KeyboardEvent) {
    if (event.key === 'Escape') cleanup()
    if (event.key === 'ArrowLeft') show(index - 1)
    if (event.key === 'ArrowRight') show(index + 1)
  }
  let closed = false
  function cleanup() {
    if (closed) return
    closed = true
    document.removeEventListener('keydown', onKey)
    viewer.remove()
    previousFocus?.focus?.()
  }
  document.addEventListener('keydown', onKey)
  show(start)
  document.body.appendChild(viewer)
  close.focus()
  return cleanup
}
