import sanitizeHtml from 'sanitize-html'

/** 정적 컨텐츠 블록 설정(data-*)과 편집기 체크 목록 속성. 서버 ArticleHtmlSanitizer와 같은 목록이다. */
const DATA_ATTRIBUTES = ['data-block', 'data-layout', 'data-columns', 'data-viewer', 'data-style', 'data-size', 'data-variant', 'data-effect', 'data-interval', 'data-autoplay', 'data-youtube', 'data-address', 'data-zoom', 'data-action', 'data-category-id', 'data-type', 'data-checked']

/** 게시글 본문은 저장할 때 서버(ArticleHtmlSanitizer)가 정제하지만, 화면에 넣기 전에 한 번 더 허용 목록으로 거른다. */
export function sanitizeContent(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: ['p', 'div', 'span', 'br', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'pre', 'code', 'hr', 'ul', 'ol', 'li', 'strong', 'b', 'em', 'i', 'u', 's', 'mark', 'sub', 'sup', 'a', 'img', 'figure', 'figcaption', 'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td', 'video', 'source'],
    allowedAttributes: {
      '*': [...DATA_ATTRIBUTES, 'style'],
      a: ['href', 'title', 'target', 'rel'],
      img: ['src', 'alt', 'title', 'width', 'height'],
      video: ['src', 'controls', 'poster', 'width', 'height'],
      source: ['src', 'type'],
      ol: ['start'],
      th: ['colspan', 'rowspan'],
      td: ['colspan', 'rowspan']
    },
    allowedClasses: { '*': ['ss-*'] },
    // 편집기 정렬(왼쪽·가운데·오른쪽)만 남긴다. 서버 ArticleHtmlSanitizer도 text-align을 허용한다.
    allowedStyles: { '*': { 'text-align': [/^(?:left|right|center|justify)$/] } },
    allowedSchemes: ['http', 'https', 'mailto', 'tel', 'sms'],
    allowedSchemesByTag: { img: ['http', 'https'], video: ['http', 'https'], source: ['http', 'https'] },
    allowProtocolRelative: false,
    transformTags: {
      a: (tagName, attribs) => ({ tagName, attribs: /^https?:/i.test(attribs.href ?? '') ? { ...attribs, target: '_blank', rel: 'noopener noreferrer' } : attribs })
    }
  })
}
