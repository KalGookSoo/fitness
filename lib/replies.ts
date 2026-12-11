import type { ArticleItem } from './articles'

export type Reply = Readonly<{
  id: string
  content: string | null
  createdBy: string | null
  maskedAuthor?: string | null
  createdDate: string | null
  parentId?: string | null
  exposed?: boolean | null
}>

/** 게시글에 딸린 댓글(작성 순). 노출을 끈 댓글은 뺀다. */
export function repliesOf(article: ArticleItem): Reply[] {
  return ((article.replies ?? []) as Reply[]).filter((reply) => reply.exposed !== false)
}

/**
 * 문의 글의 운영진 답변인지. 문의 글은 작성자와 운영진만 볼 수 있으니 작성자가 아닌 사람의 댓글은 운영진 답변이다
 * (백오피스 문의 관리도 운영진 댓글을 답변으로 본다).
 */
export const isOperatorAnswer = (article: ArticleItem, reply: Reply) => Boolean(reply.createdBy) && reply.createdBy !== article.createdBy

/** 문의 글에 운영진 답변이 하나라도 있으면 답변 완료 */
export const isAnswered = (article: ArticleItem) => repliesOf(article).some((reply) => isOperatorAnswer(article, reply))
