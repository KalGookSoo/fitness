'use client'

import Link from 'next/link'
import { startTransition, useActionState, useState } from 'react'
import type { WriteState } from '../app/categories/[categoryId]/write/actions'

type Props = {
  action: (state: WriteState, formData: FormData) => Promise<WriteState>
  cancelHref: string
  maxImages: number
  submitLabel: string
}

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

export function ArticleForm({ action, cancelHref, maxImages, submitLabel }: Props) {
  const [state, formAction, pending] = useActionState(action, { error: null })
  const [files, setFiles] = useState<File[]>([])
  const [preparing, setPreparing] = useState(false)
  const busy = pending || preparing

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    data.delete('images')
    setPreparing(true)
    const images = await Promise.all(files.map(shrink))
    setPreparing(false)
    images.forEach((image) => data.append('images', image))
    startTransition(() => formAction(data))
  }

  return (
    <form onSubmit={submit} className="mt-8 space-y-6">
      {state.error ? <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{state.error}</p> : null}
      <label className="block">
        <span className="text-sm font-bold">제목</span>
        <input name="title" required maxLength={30} defaultValue={state.title} placeholder="제목 (30자까지)" className="mt-2 w-full rounded-xl border border-black/15 bg-white px-4 py-3 outline-none focus:border-[#f2b705] focus:ring-2 focus:ring-[#f2b705]/30" />
      </label>
      <label className="block">
        <span className="text-sm font-bold">내용</span>
        <textarea name="body" rows={12} defaultValue={state.body} placeholder="오늘의 운동, 궁금한 점, 경험을 자유롭게 적어 주세요. 빈 줄로 문단을 나눌 수 있어요." className="mt-2 w-full resize-y rounded-xl border border-black/15 bg-white px-4 py-3 leading-7 outline-none focus:border-[#f2b705] focus:ring-2 focus:ring-[#f2b705]/30" />
      </label>
      <div>
        <span className="text-sm font-bold">사진 <span className="font-normal text-black/50">(최대 {maxImages}장, 본문 아래에 붙어요)</span></span>
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={(event) => setFiles(Array.from(event.target.files ?? []).slice(0, maxImages))}
          className="mt-2 block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-[#171717] file:px-4 file:py-2 file:font-bold file:text-white"
        />
        {files.length ? <p className="mt-2 text-xs text-black/55">{files.map((file) => file.name).join(', ')}</p> : null}
      </div>
      <div className="flex justify-end gap-2">
        <Link href={cancelHref} className="rounded-full border border-black/15 px-5 py-2.5 text-sm font-bold hover:bg-black/5">취소</Link>
        <button disabled={busy} className="rounded-full bg-[#f2b705] px-6 py-2.5 text-sm font-black hover:bg-[#ffc81a] disabled:opacity-60">{busy ? '올리는 중…' : submitLabel}</button>
      </div>
    </form>
  )
}
