'use client'

import { useActionState } from 'react'
import type { ReplyState } from '../app/articles/[articleId]/actions'

/** 댓글 입력. 문의 글이면 '추가 문의'로 쓴다. */
export function ReplyForm({ action, label }: { action: (state: ReplyState, formData: FormData) => Promise<ReplyState>; label: string }) {
  const [state, formAction, pending] = useActionState(action, { error: null })
  return (
    <form action={formAction} className="mt-6">
      {state.error ? <p role="alert" className="mb-3 border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">{state.error}</p> : null}
      <label className="block">
        <span className="sr-only">{label}</span>
        <textarea name="content" required maxLength={2000} rows={3} defaultValue={state.content} placeholder={`${label}을 남겨 주세요.`} className="w-full resize-y border border-white/16 bg-[#111] px-4 py-3 leading-7 outline-none placeholder:text-paper/30 focus:border-accent" />
      </label>
      <div className="mt-2 flex justify-end">
        <button disabled={pending} className="bg-accent px-5 py-3 font-mono text-xs uppercase tracking-wider text-ink hover:bg-paper disabled:opacity-60">{pending ? '올리는 중…' : `${label} 남기기 [+]`}</button>
      </div>
    </form>
  )
}
