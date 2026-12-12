/** 편집기 툴바 아이콘(16px, 선 아이콘). seesaw-console EditorIcons와 같은 모양이다. */
const paths: Record<string, string> = {
  bold: 'M5 3h5a3 3 0 0 1 0 6H5zM5 9h6a3 3 0 0 1 0 6H5z',
  italic: 'M10 3h4M4 15h4M11 3 7 15',
  underline: 'M5 3v5a4 4 0 0 0 8 0V3M4 16h10',
  strike: 'M3 9h12M12 5.5C12 4 10.7 3 9 3S6 4 6 5.5 7.5 8 9 8.5M6 12.5C6 14 7.3 15 9 15s3-1 3-2.5',
  code: 'm6 5-4 4 4 4M12 5l4 4-4 4',
  link: 'M7.5 10.5a3 3 0 0 0 4.2 0l2.6-2.6a3 3 0 0 0-4.2-4.2l-.9.9M10.5 7.5a3 3 0 0 0-4.2 0L3.7 10.1a3 3 0 0 0 4.2 4.2l.9-.9',
  quote: 'M3 4h12M6 8h9M6 12h9M3 8v4',
  bullet: 'M7 4h8M7 9h8M7 14h8M3 4h.01M3 9h.01M3 14h.01',
  ordered: 'M8 4h7M8 9h7M8 14h7M3 3h1v3M3 6h2M3 12.5c0-.8 1.8-.8 1.8 0S3 14 3 15h2',
  task: 'M2.5 3.5h3v3h-3zM2.5 11.5h3v3h-3zM3 5l1 1 2-2.5M8 5h7M8 13h7',
  codeBlock: 'M2 3h14v12H2zM6 7 4.5 9 6 11M10 7l1.5 2-1.5 2',
  table: 'M2 3h14v12H2zM2 7h14M2 11h14M7 3v12M11 3v12',
  image: 'M2 3h14v12H2zM2 12l4-4 3 3 2-2 5 5M11.5 6.5h.01',
  video: 'M2 4h14v10H2zM7.5 6.5v5l4-2.5z',
  videoFile: 'M4 2h7l3 3v11H4zM11 2v3h3M8 8v5l3.5-2.5z',
  hr: 'M2 9h14M5 5h8M5 13h8',
  undo: 'M6 4 3 7l3 3M3 7h8a4 4 0 0 1 0 8H8',
  redo: 'm12 4 3 3-3 3M15 7H7a4 4 0 0 0 0 8h3',
  alignLeft: 'M3 4h12M3 8h8M3 12h12M3 16h8',
  alignCenter: 'M3 4h12M5 8h8M3 12h12M5 16h8',
  alignRight: 'M3 4h12M7 8h8M3 12h12M7 16h8',
  rowBefore: 'M2 9h14v6H2zM9 2v5M6.5 4.5h5',
  rowAfter: 'M2 3h14v6H2zM9 11v5M6.5 13.5h5',
  colBefore: 'M9 2h6v14H9zM2 9h5M4.5 6.5v5',
  colAfter: 'M3 2h6v14H3zM11 9h5M13.5 6.5v5',
  rowDelete: 'M2 6h14v6H2zM6.5 9h5',
  colDelete: 'M6 2h6v14H6zM9 6.5v5',
  merge: 'M2 3h14v12H2zM5 9h8M10.5 6.5 13 9l-2.5 2.5M7.5 6.5 5 9l2.5 2.5',
  split: 'M2 3h14v12H2zM9 3v12M6 9H3.5M12 9h2.5',
  headerRow: 'M2 3h14v12H2zM2 7h14M4 5h10',
  trash: 'M3 5h12M7 5V3h4v2M5 5l1 10h6l1-10',
}

export function EditorIcon({ name }: { name: keyof typeof paths | string }) {
  return <svg className="rich-editor-icon" viewBox="0 0 18 18" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name] ?? ''} /></svg>
}
