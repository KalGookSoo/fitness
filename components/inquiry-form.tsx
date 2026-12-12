'use client'

import Link from 'next/link'
import { useRef, useState } from 'react'
import { collectInlineImages, collectInlineVideos } from '../lib/inline-images'
import { RichTextEditor } from './editor/rich-text-editor'

const MB = 1024 * 1024

async function failureMessage(response: Response): Promise<string> {
  if (response.status === 401) return '로그인 시간이 지났어요. 새 창에서 다시 로그인한 뒤 보내 주세요.'
  if (response.status === 403) return '이 사이트의 회원만 문의할 수 있어요.'
  if (response.status === 413) return '첨부한 파일의 전체 크기가 너무 커요.'
  if (response.status === 422) {
    const body = (await response.json().catch(() => null)) as { errors?: { message?: string }[] } | null
    return body?.errors?.[0]?.message ?? '입력한 내용을 확인해 주세요.'
  }
  return '문의를 보내지 못했어요. 잠시 후 다시 시도해 주세요.'
}

/** 1:1 문의 폼. 글쓰기와 같은 편집기를 쓰고 파일이 크므로 브라우저에서 seesaw-api로 바로 보낸다(next.config rewrites). */
export function InquiryForm({ siteId }: { siteId: string }) {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [sent, setSent] = useState(false)
  const images = useRef(new Map<string, File>())
  const videos = useRef(new Map<string, File>())
  const fileRef = useRef<HTMLInputElement>(null)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const inlineImages = collectInlineImages(content, images.current)
    const inlineVideos = collectInlineVideos(content, videos.current)
    if (!content) { setError('내용을 입력해 주세요.'); return }
    if ([...inlineImages, ...files].some((file) => file.size > 50 * MB)) { setError('사진과 파일은 하나에 50MB까지 올릴 수 있어요.'); return }
    if (inlineVideos.some((file) => file.size > 200 * MB)) { setError('동영상은 하나에 200MB까지 올릴 수 있어요.'); return }

    const body = new FormData()
    body.set('siteId', siteId)
    body.set('type', 'INQUIRY')
    body.set('title', title.trim())
    body.set('content', content)
    inlineImages.forEach((file) => body.append('inlineImages', file))
    inlineVideos.forEach((file) => body.append('inlineVideos', file))
    files.forEach((file) => body.append('multipartFiles', file))
    const send = () => fetch('/api/helpdesk-tickets', { method: 'POST', body })
    setError(null)
    setPending(true)
    try {
      let response = await send()
      if (response.status === 401) {
        // 쓰는 동안 액세스 토큰이 만료됐으면 갱신하고 한 번만 다시 보낸다
        await fetch('/auth/refresh?next=/icon.svg')
        response = await send()
      }
      if (!response.ok) { setError(await failureMessage(response)); return }
      setSent(true)
    } catch { setError('서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.') }
    finally { setPending(false) }
  }

  if (sent) {
    return (
      <div className="inset mt-6 rounded-2xl px-6 py-10 text-center" role="status">
        <p className="text-sm font-medium">문의를 접수했어요.</p>
        <p className="mt-1 text-sm text-muted">운영진이 확인한 뒤 이메일로 답해 드려요.</p>
        <Link href="/" className="btn-secondary mt-6">홈으로</Link>
      </div>
    )
  }

  return (
    <form onSubmit={submit} className="mt-6 space-y-6">
      {error ? <p role="alert" className="alert-error">{error}</p> : null}
      <label className="block">
        <span className="eyebrow">제목</span>
        <input name="title" required maxLength={100} value={title} disabled={pending} onChange={(event) => setTitle(event.target.value)} placeholder="제목 (100자까지)" className="field mt-2" />
      </label>
      <div>
        <span className="eyebrow">내용 <span className="font-normal tracking-normal">· 사진 50MB, 동영상 200MB까지</span></span>
        <div className="mt-2">
          <RichTextEditor initialContent="" label="내용" disabled={pending} onChange={setContent} onImageAdd={(url, file) => images.current.set(url, file)} onVideoAdd={(url, file) => videos.current.set(url, file)} />
        </div>
      </div>
      <div>
        <span className="eyebrow">첨부파일 <span className="font-normal tracking-normal">· 하나에 50MB까지</span></span>
        {files.length ? (
          <ul className="list mt-2">
            {files.map((file, index) => (
              <li key={`${file.name}-${index}`} className="row justify-between gap-4 text-sm">
                <span className="min-w-0 break-all">{file.name}</span>
                <button type="button" disabled={pending} aria-label={`${file.name} 첨부 취소`} onClick={() => setFiles((current) => current.filter((_, position) => position !== index))} className="shrink-0 text-xs text-muted hover:text-paper">삭제</button>
              </li>
            ))}
          </ul>
        ) : null}
        <div className="mt-2">
          <button type="button" disabled={pending} onClick={() => fileRef.current?.click()} className="btn-secondary btn-sm">파일 선택</button>
          <input ref={fileRef} type="file" multiple hidden aria-label="첨부파일" onChange={(event) => { const added = Array.from(event.target.files ?? []); setFiles((current) => [...current, ...added]); event.target.value = '' }} />
        </div>
      </div>
      <div className="grid grid-cols-[auto_1fr] gap-3 md:flex md:justify-end">
        <Link href="/" className="btn-secondary">취소</Link>
        <button disabled={pending} className="btn-primary md:px-8">{pending ? '보내는 중…' : '문의 보내기'}</button>
      </div>
    </form>
  )
}
