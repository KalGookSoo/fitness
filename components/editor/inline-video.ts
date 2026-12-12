import { Node } from '@tiptap/react'

/** 본문에 올린 동영상 파일. 저장 형식은 video 태그다. */
export const InlineVideo = Node.create({
  name: 'inlineVideo',
  group: 'block',
  atom: true,
  draggable: true,
  addAttributes() { return { src: { default: null } } },
  parseHTML() { return [{ tag: 'video[src]' }] },
  renderHTML({ HTMLAttributes }) { return ['video', { ...HTMLAttributes, controls: 'true' }] },
})
