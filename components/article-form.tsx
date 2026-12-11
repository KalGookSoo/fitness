'use client'

import Link from 'next/link'
import { startTransition, useActionState, useRef, useState } from 'react'
import type { WriteState } from '../app/categories/[categoryId]/write/actions'
import { collectInlineImages } from '../lib/inline-images'
import { RichTextEditor } from './editor/rich-text-editor'

type Props = {
  action: (state: WriteState, formData: FormData) => Promise<WriteState>
  cancelHref: string
  maxImages: number
  submitLabel: string
}

/** 서버 요청 한 번에 보낼 수 있는 크기(Vercel 4.5MB, next.config 4mb)보다 조금 작게 잡는다. */
const MAX_UPLOAD_BYTES = 3_800_000

/** 큰 사진은 올리기 전에 긴 변 1600px JPEG로 줄인다(서버 요청 크기 제한 대비). */
async function shrink(file: File): Promise<File> {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') return file
  try {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height))
    if (scale === 1 && file.size < 700_000) return file
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85))
    return blob ? new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }) : file
  } catch { return file }
}

/** 글쓰기 폼. 본문은 seesaw-console과 같은 위지윅 편집기로 쓰고, 본문 속 이미지는 순서대로 inlineImages로 보낸다. */
export function ArticleForm({ action, cancelHref, maxImages, submitLabel }: Props) {
  const [state, formAction, pending] = useActionState(action, { error: null })
  const [content, setContent] = useState('')
  const [localError, setLocalError] = useState<string | null>(null)
  const [preparing, setPreparing] = useState(false)
  const images = useRef(new Map<string, File>())
  const busy = pending || preparing
  const error = localError ?? state.error

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLocalError(null)
    const data = new FormData(event.currentTarget)
    const files = collectInlineImages(content, images.current)
    if (files.length > maxImages) { setLocalError(`사진은 ${maxImages}장까지 넣을 수 있어요. 지금 ${files.length}장이에요.`); return }
    setPreparing(true)
    const shrunk = await Promise.all(files.map(shrink))
    setPreparing(false)
    if (shrunk.reduce((sum, file) => sum + file.size, 0) > MAX_UPLOAD_BYTES) { setLocalError('사진 용량이 너무 커요. 사진 수를 줄여 주세요.'); return }
    data.set('content', content)
    shrunk.forEach((image) => data.append('images', image))
    startTransition(() => formAction(data))
  }

  return (
    <form onSubmit={submit} className="mt-8 space-y-6">
      {error ? <p role="alert" className="border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-300">{error}</p> : null}
      <label className="block">
        <span className="bracket font-mono text-[0.7rem] uppercase tracking-wider text-paper/55">제목</span>
        <input name="title" required maxLength={30} defaultValue={state.title} placeholder="제목 (30자까지)" className="mt-2 w-full border border-white/16 bg-[#111] px-4 py-3 text-lg outline-none placeholder:text-paper/30 focus:border-accent" />
      </label>
      <div>
        <span className="font-mono text-[0.7rem] uppercase tracking-wider text-paper/55"><span className="bracket">내용</span> <span className="normal-case text-paper/40">사진 최대 {maxImages}장, 동영상은 유튜브 주소</span></span>
        <div className="mt-2">
          <RichTextEditor initialContent="" label="내용" disabled={busy} onChange={setContent} onImageAdd={(url, file) => images.current.set(url, file)} />
        </div>
      </div>
      <div className="flex justify-end gap-2 font-mono text-xs uppercase tracking-wider">
        <Link href={cancelHref} className="border border-white/20 px-5 py-3 hover:border-accent hover:text-accent">취소</Link>
        <button disabled={busy} className="bg-accent px-6 py-3 uppercase text-ink hover:bg-paper disabled:opacity-60">{busy ? '올리는 중…' : `${submitLabel} [+]`}</button>
      </div>
    </form>
  )
}
