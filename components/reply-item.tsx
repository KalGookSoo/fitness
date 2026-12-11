'use client'

import { useActionState, useState } from 'react'
import type { ReplyState } from '../app/articles/[articleId]/actions'

type Props = {
  id: string
  meta: React.ReactNode
  content: string
  highlight: boolean
  canEdit: boolean
  canDelete: boolean
  updateAction: (state: ReplyState, formData: FormData) => Promise<ReplyState>
  deleteAction: (state: ReplyState) => Promise<ReplyState>
}

/** 댓글 한 개. 내 댓글이면 수정(그 자리에서 고치기)·삭제(한 번 더 확인) 버튼을 보인다. */
export function ReplyItem({ id, meta, content, highlight, canEdit, canDelete, updateAction, deleteAction }: Props) {
  const [mode, setMode] = useState<'view' | 'edit' | 'delete'>('view')
  const [updateState, update, updating] = useActionState(updateAction, { error: null })
  const [deleteState, remove, deleting] = useActionState(deleteAction, { error: null })
  const error = mode === 'edit' ? updateState.error : mode === 'delete' ? deleteState.error : null

  return (
    <li id={`reply-${id}`} className={`card scroll-mt-20 px-4 py-4${highlight ? ' ring-1 ring-accent/40' : ''}`}>
      <div className="flex items-center gap-2">
        <p className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1 text-xs text-faint">{meta}</p>
        {mode === 'view' && (canEdit || canDelete) ? (
          <span className="flex shrink-0 items-center text-xs">
            {canEdit ? <button type="button" onClick={() => setMode('edit')} className="rounded-full px-2 py-1 text-muted hover:text-paper">수정</button> : null}
            {canDelete ? <button type="button" onClick={() => setMode('delete')} className="rounded-full px-2 py-1 text-muted hover:text-paper">삭제</button> : null}
          </span>
        ) : null}
      </div>

      {error ? <p role="alert" className="alert-error mt-3">{error}</p> : null}

      {mode === 'edit' ? (
        <form action={update} className="mt-3">
          <label className="block">
            <span className="sr-only">댓글 수정</span>
            <textarea name="content" required maxLength={2000} rows={3} autoFocus defaultValue={updateState.content ?? content} className="field resize-y text-sm leading-6" />
          </label>
          <div className="mt-3 flex justify-end gap-2">
            <button type="button" onClick={() => setMode('view')} disabled={updating} className="btn-secondary btn-sm">취소</button>
            <button disabled={updating} className="btn-primary btn-sm">{updating ? '저장 중…' : '저장'}</button>
          </div>
        </form>
      ) : (
        <p className="mt-2 whitespace-pre-line break-words text-sm leading-6">{content}</p>
      )}

      {mode === 'delete' ? (
        <form action={remove} className="inset mt-3 flex flex-wrap items-center justify-between gap-2 px-4 py-3">
          <span className="text-sm text-muted">이 댓글을 지울까요? 되돌릴 수 없어요.</span>
          <span className="ml-auto flex gap-2">
            <button type="button" onClick={() => setMode('view')} disabled={deleting} className="btn-secondary btn-sm">취소</button>
            <button disabled={deleting} className="btn-secondary btn-sm text-[#e2806c]">{deleting ? '지우는 중…' : '삭제'}</button>
          </span>
        </form>
      ) : null}
    </li>
  )
}
