import { Node } from '@tiptap/react'

const ID = /^[A-Za-z0-9_-]{11}$/

/** 유튜브 주소(watch, youtu.be, shorts, embed, live)나 영상 ID에서 11자리 ID를 꺼낸다. */
export function youtubeId(input: string): string | null {
  const value = input.trim()
  if (ID.test(value)) return value
  let url: URL
  try { url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`) } catch { return null }
  const host = url.hostname.replace(/^(www|m|music)\./, '')
  let id: string | null = null
  if (host === 'youtu.be') id = url.pathname.split('/')[1] ?? null
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') id = url.searchParams.get('v') ?? url.pathname.match(/^\/(?:shorts|embed|live)\/([^/?#]+)/)?.[1] ?? null
  return id && ID.test(id) ? id : null
}

/**
 * 유튜브 동영상 블록. 저장 형식은 seesaw-console 동영상 블록과 같다
 * (div.ss-video[data-youtube] 안에 썸네일 링크). 글 화면에서 누르면 재생기로 바뀐다.
 */
export const YoutubeVideo = Node.create({
  name: 'youtubeVideo',
  group: 'block',
  atom: true,
  draggable: true,
  selectable: true,
  addAttributes() {
    return { id: { default: null, parseHTML: (element) => element.getAttribute('data-youtube'), renderHTML: () => ({}) } }
  },
  parseHTML() { return [{ tag: 'div.ss-video[data-youtube]' }] },
  renderHTML({ node }) {
    const id = String(node.attrs.id ?? '')
    return ['div', { class: 'ss-block ss-video', 'data-block': 'video', 'data-youtube': id },
      ['a', { class: 'ss-video-link', href: `https://www.youtube.com/watch?v=${id}` }, ['img', { src: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`, alt: '동영상' }]]]
  },
  // 편집 중에는 링크로 이동하지 않도록 썸네일만 보인다
  addNodeView() {
    return ({ node }) => {
      const dom = document.createElement('div')
      dom.className = 'ss-block ss-video'
      const frame = document.createElement('span')
      frame.className = 'ss-video-link'
      const image = document.createElement('img')
      image.src = `https://i.ytimg.com/vi/${String(node.attrs.id ?? '')}/hqdefault.jpg`
      image.alt = '유튜브 동영상'
      frame.append(image)
      dom.append(frame)
      return { dom }
    }
  },
})
