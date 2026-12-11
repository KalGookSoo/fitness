import Link from 'next/link'
import { createReply, deleteReply, updateReply } from '../app/articles/[articleId]/actions'
import type { ArticleItem } from '../lib/articles'
import { formatEventDate } from '../lib/format'
import type { CurrentUser } from '../lib/auth'
import { isOperatorAnswer, repliesOf, replyPermissions } from '../lib/replies'
import { ReplyForm } from './reply-form'
import { ReplyItem } from './reply-item'

/**
 * 글 아래 댓글. 문의 글은 운영진 댓글을 '운영진 답변'으로 강조하고, 질문자는 추가 문의를 남길 수 있다.
 * 댓글 본문은 seesaw-web-v2처럼 일반 글자로 보인다(서버가 바꾼 HTML 엔티티만 되돌리고 줄바꿈 유지).
 */
const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", apos: "'" }
const decodeEntities = (value: string) => value.replace(/&(amp|lt|gt|quot|#39|apos);/g, (_, name: string) => ENTITIES[name])

export function ReplySection({ article, qna, user }: { article: ArticleItem; qna: boolean; user: CurrentUser | null }) {
  const signedIn = Boolean(user)
  const replies = repliesOf(article)
  const label = qna ? '추가 문의' : '댓글'
  const here = `/articles/${article.id}`
  return (
    <section id="replies" aria-label={qna ? '답변' : '댓글'} className="scroll-mt-20 border-t border-line py-6">
      <h2 className="text-lg font-semibold">{qna ? '답변' : '댓글'} <span className="font-normal text-faint">{replies.length}</span></h2>
      {replies.length === 0 ? (
        <p className="inset mt-4 rounded-2xl px-6 py-6 text-center text-sm text-muted">{qna ? '아직 답변이 없어요. 운영진이 확인하고 답해 드릴게요.' : '아직 댓글이 없어요.'}</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {replies.map((reply) => {
            const answer = qna && isOperatorAnswer(article, reply)
            const { canEdit, canDelete } = replyPermissions(user, reply)
            return (
              <ReplyItem
                key={reply.id}
                id={reply.id}
                highlight={answer}
                content={decodeEntities(reply.content ?? '')}
                canEdit={canEdit}
                canDelete={canDelete}
                updateAction={updateReply.bind(null, article.id, reply.id)}
                deleteAction={deleteReply.bind(null, article.id, reply.id)}
                meta={<>
                  {answer ? <span className="chip">운영진 답변</span> : <span className="text-muted">{qna ? '추가 문의' : reply.maskedAuthor ?? '회원'}</span>}
                  <span>{formatEventDate(reply.createdDate)}</span>
                </>}
              />
            )
          })}
        </ul>
      )}
      {signedIn ? (
        <ReplyForm action={createReply.bind(null, article.id)} label={label} />
      ) : qna ? null : (
        <Link href={`/sign-in?next=${encodeURIComponent(`${here}#replies`)}`} className="btn-secondary mt-4 w-full">로그인하고 댓글 쓰기</Link>
      )}
    </section>
  )
}
