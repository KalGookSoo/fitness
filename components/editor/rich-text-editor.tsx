'use client'

import { EditorContent, useEditor, useEditorState } from '@tiptap/react'
import type { Editor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import { TableKit } from '@tiptap/extension-table'
import { TaskItem, TaskList } from '@tiptap/extension-list'
import TextAlign from '@tiptap/extension-text-align'
import { Placeholder } from '@tiptap/extensions'
import { useEffect, useRef, useState } from 'react'
import { IMAGE_TYPES, VIDEO_TYPES } from '../../lib/inline-images'
import { EditorIcon } from './editor-icons'
import { InlineVideo } from './inline-video'
import { YoutubeVideo, youtubeId } from './youtube-video'
import '../../app/ss-blocks.css'
import '../../app/ss-theme.css'
import '../../app/rich-editor.css'

/** 표 크기 제한(seesaw-console과 같다). */
const LIMITS = { tableRows: 50, tableCols: 8 }

type RichTextEditorProps = {
  initialContent: string
  label: string
  disabled?: boolean
  onChange: (html: string) => void
  /** 새로 넣은 이미지. 저장할 때 blob: 주소 순서대로 inlineImages로 보낸다. */
  onImageAdd: (blobUrl: string, file: File) => void
  /** 동영상 파일을 받는 화면에서만 준다. 저장할 때 blob: 주소 순서대로 inlineVideos로 보낸다. */
  onVideoAdd?: (blobUrl: string, file: File) => void
}

function Tool({ label, shortcut, active, disabled, onClick, icon }: { label: string; shortcut?: string; active?: boolean; disabled?: boolean; onClick: () => void; icon: string }) {
  const title = shortcut ? `${label} (${shortcut})` : label
  return <button type="button" className={`rich-editor-tool${active ? ' is-active' : ''}`} aria-label={label} title={title} aria-pressed={active} disabled={disabled} onMouseDown={(event) => event.preventDefault()} onClick={onClick}><EditorIcon name={icon} /></button>
}

function tableSize(editor: Editor) {
  const { $from } = editor.state.selection
  for (let depth = $from.depth; depth > 0; depth -= 1) {
    const node = $from.node(depth)
    if (node.type.name !== 'table') continue
    let cols = 0
    node.forEach((row) => { let count = 0; row.forEach((cell) => { count += Number(cell.attrs.colspan ?? 1) }); cols = Math.max(cols, count) })
    return { rows: node.childCount, cols }
  }
  return null
}

/** 편집기가 끝에 자동으로 붙이는 빈 문단은 내용으로 보지 않는다. */
const htmlOf = (editor: Editor) => editor.isEmpty ? '' : editor.getHTML().replace(/(<p><\/p>)+$/, '')

/**
 * seesaw-console 정적 컨텐츠 편집기와 같은 깃헙식 위지윅 편집기.
 * 결과는 서버(ArticleHtmlSanitizer)가 다시 정제한다.
 */
export function RichTextEditor({ initialContent, label, disabled = false, onChange, onImageAdd, onVideoAdd }: RichTextEditorProps) {
  const fileRef = useRef<HTMLInputElement>(null)
  const videoFileRef = useRef<HTMLInputElement>(null)
  const linkRef = useRef<HTMLInputElement>(null)
  const [linkOpen, setLinkOpen] = useState(false)
  const [linkValue, setLinkValue] = useState('')
  const [linkError, setLinkError] = useState('')
  const [mod, setMod] = useState('Ctrl')
  const videoRef = useRef<HTMLInputElement>(null)
  const [videoOpen, setVideoOpen] = useState(false)
  const [videoValue, setVideoValue] = useState('')
  const [videoError, setVideoError] = useState('')
  const openLinkRef = useRef<() => void>(() => undefined)
  const addFilesRef = useRef<(files: File[]) => boolean>(() => false)
  const lastHtml = useRef<string | null>(null)

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ link: { openOnClick: false, autolink: true, linkOnPaste: true, defaultProtocol: 'https' } }),
      Image,
      YoutubeVideo,
      ...(onVideoAdd ? [InlineVideo] : []),
      TableKit.configure({ table: { resizable: false } }),
      TaskList,
      TaskItem.configure({ nested: true }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Placeholder.configure({ placeholder: '내용을 입력하세요. 이미지는 끌어다 놓거나 붙여 넣을 수 있습니다.' }),
    ],
    content: initialContent,
    editable: !disabled,
    // Next 서버 렌더링과 어긋나지 않도록 브라우저에서 만든다
    immediatelyRender: false,
    editorProps: {
      attributes: { class: 'rich-editor-content ss-content', 'aria-label': label, role: 'textbox', 'aria-multiline': 'true' },
      handleKeyDown: (_view, event) => {
        if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); openLinkRef.current(); return true }
        return false
      },
      handlePaste: (_view, event) => addFilesRef.current(Array.from(event.clipboardData?.files ?? [])),
      handleDrop: (_view, event) => addFilesRef.current(Array.from((event as DragEvent).dataTransfer?.files ?? [])),
    },
    onCreate: ({ editor: current }) => { lastHtml.current ??= htmlOf(current) },
    onUpdate: ({ editor: current }) => {
      const html = htmlOf(current)
      if (lastHtml.current === null) { lastHtml.current = html; return }
      if (html === lastHtml.current) return
      lastHtml.current = html
      onChange(html)
    },
  })

  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => {
      if (!current) return null
      const level = [1, 2, 3].find((value) => current.isActive('heading', { level: value }))
      return {
        block: level ? String(level) : 'p',
        bold: current.isActive('bold'), italic: current.isActive('italic'), underline: current.isActive('underline'), strike: current.isActive('strike'), code: current.isActive('code'),
        link: current.isActive('link'), quote: current.isActive('blockquote'), bullet: current.isActive('bulletList'), ordered: current.isActive('orderedList'), task: current.isActive('taskList'), codeBlock: current.isActive('codeBlock'),
        alignCenter: current.isActive({ textAlign: 'center' }), alignRight: current.isActive({ textAlign: 'right' }),
        inTable: current.isActive('table'), size: tableSize(current),
        canMerge: current.can().mergeCells(), canSplit: current.can().splitCell(),
        canUndo: current.can().undo(), canRedo: current.can().redo(),
      }
    },
  })

  useEffect(() => { editor?.setEditable(!disabled) }, [editor, disabled])
  // eslint-disable-next-line react-hooks/set-state-in-effect -- 단축키 표기는 브라우저에서만 알 수 있다
  useEffect(() => { if (/Mac|iPhone|iPad/.test(navigator.platform)) setMod('⌘') }, [])

  function addFiles(files: File[]) {
    const images = files.filter((file) => IMAGE_TYPES.includes(file.type))
    const videos = onVideoAdd ? files.filter((file) => VIDEO_TYPES.includes(file.type)) : []
    if (!editor || images.length + videos.length === 0) return false
    for (const file of images) {
      const url = URL.createObjectURL(file)
      onImageAdd(url, file)
      // 방금 넣은 사진이나 동영상이 선택돼 있어도 지우지 않고 그 뒤에 넣는다
      editor.chain().focus().insertContentAt(editor.state.selection.to, { type: 'image', attrs: { src: url, alt: file.name.replace(/\.[^.]+$/, '') } }).run()
    }
    for (const file of videos) {
      const url = URL.createObjectURL(file)
      onVideoAdd?.(url, file)
      editor.chain().focus().insertContentAt(editor.state.selection.to, { type: 'inlineVideo', attrs: { src: url } }).run()
    }
    if (fileRef.current) fileRef.current.value = ''
    if (videoFileRef.current) videoFileRef.current.value = ''
    return true
  }
  function openLink() {
    if (!editor) return
    setLinkValue(editor.getAttributes('link').href ?? '')
    setLinkError('')
    setVideoOpen(false)
    setLinkOpen(true)
    setTimeout(() => linkRef.current?.focus(), 0)
  }
  useEffect(() => { openLinkRef.current = openLink; addFilesRef.current = addFiles })

  function openVideo() {
    setLinkOpen(false)
    setVideoValue('')
    setVideoError('')
    setVideoOpen(true)
    setTimeout(() => videoRef.current?.focus(), 0)
  }
  function applyVideo() {
    if (!editor) return
    const id = youtubeId(videoValue)
    if (!id) { setVideoError('유튜브 영상 주소를 붙여 넣어 주세요. 예: https://youtu.be/...'); return }
    // 사진 등이 선택돼 있어도 지우지 않고 그 뒤에 넣는다
    editor.chain().focus().insertContentAt(editor.state.selection.to, { type: 'youtubeVideo', attrs: { id } }).run()
    setVideoOpen(false)
  }

  function applyLink() {
    if (!editor) return
    const href = linkValue.trim()
    if (!href) { editor.chain().focus().extendMarkRange('link').unsetLink().run(); setLinkOpen(false); return }
    const normalized = /^(https?:\/\/|mailto:|tel:|\/|#)/i.test(href) ? href : `https://${href}`
    if (!/^(https?:\/\/[^\s]+|mailto:[^\s]+|tel:[0-9+-]+|\/[^\s]*|#[\w-]*)$/i.test(normalized)) { setLinkError('웹 주소, mailto:, tel: 형식으로 입력해 주세요.'); return }
    const chain = editor.chain().focus().extendMarkRange('link')
    if (editor.state.selection.empty && !editor.isActive('link')) chain.insertContent({ type: 'text', text: normalized, marks: [{ type: 'link', attrs: { href: normalized } }] }).run()
    else chain.setLink({ href: normalized }).run()
    setLinkOpen(false)
  }

  const off = !editor || disabled
  const run = (action: (chain: ReturnType<Editor['chain']>) => ReturnType<Editor['chain']>) => () => { if (editor) action(editor.chain().focus()).run() }
  const size = state?.size
  const showTable = state?.inTable

  return <div className={`rich-editor${disabled ? ' is-disabled' : ''}`}>
    <div className="rich-editor-toolbar" role="toolbar" aria-label="본문 서식">
      <select className="rich-editor-heading" aria-label="문단 형식" disabled={off} value={state?.block ?? 'p'} onChange={(event) => {
        const value = event.target.value
        if (value === 'p') editor?.chain().focus().setParagraph().run()
        else editor?.chain().focus().setHeading({ level: Number(value) as 1 | 2 | 3 }).run()
      }}>
        <option value="p">본문</option><option value="1">제목 1</option><option value="2">제목 2</option><option value="3">제목 3</option>
      </select>
      <span className="rich-editor-divider" aria-hidden="true" />
      <Tool icon="bold" label="굵게" shortcut={`${mod}+B`} active={state?.bold} disabled={off} onClick={run((c) => c.toggleBold())} />
      <Tool icon="italic" label="기울임" shortcut={`${mod}+I`} active={state?.italic} disabled={off} onClick={run((c) => c.toggleItalic())} />
      <Tool icon="underline" label="밑줄" shortcut={`${mod}+U`} active={state?.underline} disabled={off} onClick={run((c) => c.toggleUnderline())} />
      <Tool icon="strike" label="취소선" shortcut={`${mod}+Shift+S`} active={state?.strike} disabled={off} onClick={run((c) => c.toggleStrike())} />
      <Tool icon="code" label="코드" shortcut={`${mod}+E`} active={state?.code} disabled={off} onClick={run((c) => c.toggleCode())} />
      <Tool icon="link" label="링크" shortcut={`${mod}+K`} active={state?.link} disabled={off} onClick={openLink} />
      <span className="rich-editor-divider" aria-hidden="true" />
      <Tool icon="alignLeft" label="왼쪽 정렬" active={!state?.alignCenter && !state?.alignRight} disabled={off} onClick={run((c) => c.setTextAlign('left'))} />
      <Tool icon="alignCenter" label="가운데 정렬" active={state?.alignCenter} disabled={off} onClick={run((c) => c.setTextAlign('center'))} />
      <Tool icon="alignRight" label="오른쪽 정렬" active={state?.alignRight} disabled={off} onClick={run((c) => c.setTextAlign('right'))} />
      <span className="rich-editor-divider" aria-hidden="true" />
      <Tool icon="quote" label="인용" shortcut={`${mod}+Shift+B`} active={state?.quote} disabled={off} onClick={run((c) => c.toggleBlockquote())} />
      <Tool icon="bullet" label="글머리 목록" shortcut={`${mod}+Shift+8`} active={state?.bullet} disabled={off} onClick={run((c) => c.toggleBulletList())} />
      <Tool icon="ordered" label="번호 목록" shortcut={`${mod}+Shift+7`} active={state?.ordered} disabled={off} onClick={run((c) => c.toggleOrderedList())} />
      <Tool icon="task" label="체크 목록" shortcut={`${mod}+Shift+9`} active={state?.task} disabled={off} onClick={run((c) => c.toggleTaskList())} />
      <Tool icon="codeBlock" label="코드 블록" active={state?.codeBlock} disabled={off} onClick={run((c) => c.toggleCodeBlock())} />
      <Tool icon="table" label="표 넣기" disabled={off || state?.inTable} onClick={run((c) => c.insertTable({ rows: 3, cols: 3, withHeaderRow: true }))} />
      <Tool icon="image" label="이미지 넣기" disabled={off} onClick={() => fileRef.current?.click()} />
      <Tool icon="video" label="동영상 넣기(유튜브)" active={videoOpen} disabled={off} onClick={openVideo} />
      {onVideoAdd ? <Tool icon="videoFile" label="동영상 파일 넣기" disabled={off} onClick={() => videoFileRef.current?.click()} /> : null}
      <Tool icon="hr" label="가로줄" disabled={off} onClick={run((c) => c.setHorizontalRule())} />
      <span className="rich-editor-spacer" />
      <Tool icon="undo" label="되돌리기" shortcut={`${mod}+Z`} disabled={off || !state?.canUndo} onClick={run((c) => c.undo())} />
      <Tool icon="redo" label="다시 실행" shortcut={`${mod}+Shift+Z`} disabled={off || !state?.canRedo} onClick={run((c) => c.redo())} />
      <input ref={fileRef} type="file" accept={IMAGE_TYPES.join(',')} multiple hidden onChange={(event) => addFiles(Array.from(event.target.files ?? []))} />
      {onVideoAdd ? <input ref={videoFileRef} type="file" accept={VIDEO_TYPES.join(',')} multiple hidden onChange={(event) => addFiles(Array.from(event.target.files ?? []))} /> : null}
    </div>
    {showTable && <div className="rich-editor-toolbar is-table" role="toolbar" aria-label="표 편집">
      <span className="rich-editor-table-size">{size ? `${size.rows}행 × ${size.cols}열` : '표 안을 눌러 편집하세요'}</span>
      <Tool icon="rowBefore" label="위에 행 추가" disabled={off || !size || size.rows >= LIMITS.tableRows} onClick={run((c) => c.addRowBefore())} />
      <Tool icon="rowAfter" label="아래에 행 추가" disabled={off || !size || size.rows >= LIMITS.tableRows} onClick={run((c) => c.addRowAfter())} />
      <Tool icon="colBefore" label="왼쪽에 열 추가" disabled={off || !size || size.cols >= LIMITS.tableCols} onClick={run((c) => c.addColumnBefore())} />
      <Tool icon="colAfter" label="오른쪽에 열 추가" disabled={off || !size || size.cols >= LIMITS.tableCols} onClick={run((c) => c.addColumnAfter())} />
      <Tool icon="rowDelete" label="행 삭제" disabled={off || !size || size.rows <= 1} onClick={run((c) => c.deleteRow())} />
      <Tool icon="colDelete" label="열 삭제" disabled={off || !size || size.cols <= 1} onClick={run((c) => c.deleteColumn())} />
      <Tool icon="merge" label="셀 합치기" disabled={off || !state?.canMerge} onClick={run((c) => c.mergeCells())} />
      <Tool icon="split" label="셀 나누기" disabled={off || !state?.canSplit} onClick={run((c) => c.splitCell())} />
      <Tool icon="headerRow" label="머리글 행 켜기/끄기" disabled={off || !size} onClick={run((c) => c.toggleHeaderRow())} />
      <Tool icon="trash" label="표 삭제" disabled={off || !size} onClick={run((c) => c.deleteTable())} />
      {size && (size.rows >= LIMITS.tableRows || size.cols >= LIMITS.tableCols) && <span className="rich-editor-table-limit">표는 최대 {LIMITS.tableRows}행 {LIMITS.tableCols}열입니다.</span>}
    </div>}
    {linkOpen && <div className="rich-editor-link" role="group" aria-label="링크 편집">
      <input ref={linkRef} type="text" aria-label="링크 주소" placeholder="https://" value={linkValue} onChange={(event) => setLinkValue(event.target.value)} onKeyDown={(event) => {
        if (event.key === 'Enter') { event.preventDefault(); applyLink() }
        if (event.key === 'Escape') { event.preventDefault(); setLinkOpen(false); editor?.commands.focus() }
      }} />
      <button type="button" className="is-primary" onClick={applyLink}>적용</button>
      {state?.link && <button type="button" onClick={() => { editor?.chain().focus().extendMarkRange('link').unsetLink().run(); setLinkOpen(false) }}>링크 해제</button>}
      <button type="button" onClick={() => { setLinkOpen(false); editor?.commands.focus() }}>닫기</button>
      {linkError && <p className="rich-editor-link-error" role="alert">{linkError}</p>}
    </div>}
    {videoOpen && <div className="rich-editor-link" role="group" aria-label="동영상 넣기">
      <input ref={videoRef} type="url" inputMode="url" aria-label="유튜브 주소" placeholder="유튜브 주소 (https://youtu.be/...)" value={videoValue} onChange={(event) => setVideoValue(event.target.value)} onKeyDown={(event) => {
        if (event.key === 'Enter') { event.preventDefault(); applyVideo() }
        if (event.key === 'Escape') { event.preventDefault(); setVideoOpen(false); editor?.commands.focus() }
      }} />
      <button type="button" className="is-primary" onClick={applyVideo}>넣기</button>
      <button type="button" onClick={() => { setVideoOpen(false); editor?.commands.focus() }}>닫기</button>
      {videoError ? <p className="rich-editor-link-error" role="alert">{videoError}</p> : <p className="rich-editor-link-hint">유튜브에 올린 영상 주소를 넣으면 글에서 바로 재생돼요.</p>}
    </div>}
    <EditorContent editor={editor} />
  </div>
}
