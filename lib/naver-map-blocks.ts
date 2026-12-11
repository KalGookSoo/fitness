/**
 * 정적 컨텐츠 지도 블록(.ss-map[data-address])에 네이버 지도를 붙인다.
 * 키가 없거나 주소를 찾지 못하면 블록에 있는 장소 이름·주소·링크를 그대로 둔다.
 * 네이버 클라우드 콘솔 Application에서 Dynamic Map과 Geocoding을 모두 켜고, 이 앱의 주소를 Web 서비스 URL로 등록해야 한다.
 */
type LatLng = unknown
type NaverMap = { destroy: () => void }
type GeocodeResult = { v2?: { addresses?: { x: string; y: string }[] } }
type NaverMaps = {
  LatLng: new (lat: number, lng: number) => LatLng
  Map: new (element: HTMLElement, options: { center: LatLng; zoom: number; scrollWheel?: boolean }) => NaverMap
  Marker: new (options: { position: LatLng; map: NaverMap }) => unknown
  Service?: { geocode: (options: { query: string }, callback: (status: unknown, response: GeocodeResult) => void) => void; Status: { OK: unknown } }
}
type NaverWindow = Window & { naver?: { maps?: NaverMaps }; __ssNaverMaps?: Promise<NaverMaps> }

function loadNaverMaps(clientId: string): Promise<NaverMaps> {
  const win = window as NaverWindow
  if (win.naver?.maps?.Service) return Promise.resolve(win.naver.maps)
  if (win.__ssNaverMaps) return win.__ssNaverMaps
  win.__ssNaverMaps = new Promise<NaverMaps>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = `https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=${encodeURIComponent(clientId)}&submodules=geocoder`
    script.async = true
    script.onload = () => (win.naver?.maps?.Service ? resolve(win.naver.maps) : reject(new Error('naver maps unavailable')))
    script.onerror = () => reject(new Error('naver maps load failed'))
    document.head.appendChild(script)
  }).catch((error: unknown) => { win.__ssNaverMaps = undefined; throw error })
  return win.__ssNaverMaps
}

function geocode(maps: NaverMaps, query: string): Promise<{ lat: number; lng: number } | null> {
  return new Promise((resolve) => {
    if (!maps.Service) { resolve(null); return }
    maps.Service.geocode({ query }, (status, response) => {
      const first = status === maps.Service?.Status.OK ? response.v2?.addresses?.[0] : undefined
      resolve(first ? { lat: Number(first.y), lng: Number(first.x) } : null)
    })
  })
}

/** 지도 블록을 찾아 지도를 그린다. 반환 함수는 그린 지도를 없앤다. */
export function enhanceMapBlocks(root: HTMLElement, clientId: string | undefined): () => void {
  const blocks = Array.from(root.querySelectorAll<HTMLElement>('.ss-map[data-address]')).filter((block) => block.dataset.address?.trim())
  if (!clientId || blocks.length === 0) return () => {}
  let disposed = false
  const cleanups: (() => void)[] = []
  loadNaverMaps(clientId).then((maps) => blocks.forEach(async (block) => {
    const point = await geocode(maps, block.dataset.address!.trim())
    if (disposed || !point) return
    const canvas = document.createElement('div')
    canvas.className = 'ss-map-canvas'
    canvas.setAttribute('role', 'img')
    canvas.setAttribute('aria-label', `${block.querySelector('.ss-map-name')?.textContent || block.dataset.address} 지도`)
    block.prepend(canvas)
    try {
      const center = new maps.LatLng(point.lat, point.lng)
      const map = new maps.Map(canvas, { center, zoom: 16, scrollWheel: false })
      new maps.Marker({ position: center, map })
      cleanups.push(() => { map.destroy(); canvas.remove() })
    } catch { canvas.remove() }
  })).catch(() => { /* 키 인증 실패 등: 텍스트와 링크만 둔다 */ })
  return () => { disposed = true; cleanups.splice(0).forEach((cleanup) => cleanup()) }
}
