'use client'

import { useActionState } from 'react'
import type { ReplyState } from '../app/articles/[articleId]/actions'

/** 댓글 입력. 문의 글이면 '추가 문의'로 쓴다. */
export function ReplyForm({ action, label }: { action: (state: ReplyState, formData: FormData) => Promise<ReplyState>; label: string }) {
  const [state, formAction, pending] = useActionState(action, { error: null })
  return (
    <form action={formAction} className="mt-3">
      {state.error ? <p role="alert" className="alert-error mb-2">{state.error}</p> : null}
      <label className="block">
        <span className="sr-only">{label}</span>
        <textarea name="content" required maxLength={2000} rows={3} defaultValue={state.content} placeholder={`${label}을 남겨 주세요.`} className="field resize-y text-sm leading-6" />
      </label>
      <div className="mt-2 flex justify-end">
        <button disabled={pending} className="btn-secondary px-4 py-2.5 text-[13px]">{pending ? '올리는 중…' : `${label} 남기기`}</button>
      </div>
    </form>
  )
}
