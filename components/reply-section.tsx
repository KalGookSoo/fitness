import Link from 'next/link'
import { createReply } from '../app/articles/[articleId]/actions'
import type { ArticleItem } from '../lib/articles'
import { formatEventDate } from '../lib/format'
import { isOperatorAnswer, repliesOf } from '../lib/replies'
import { ReplyForm } from './reply-form'

/**
 * 글 아래 댓글. 문의 글은 운영진 댓글을 '운영진 답변'으로 강조하고, 질문자는 추가 문의를 남길 수 있다.
 * 댓글 본문은 seesaw-web-v2처럼 일반 글자로 보인다(서버가 바꾼 HTML 엔티티만 되돌리고 줄바꿈 유지).
 */
const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", apos: "'" }
const decodeEntities = (value: string) => value.replace(/&(amp|lt|gt|quot|#39|apos);/g, (_, name: string) => ENTITIES[name])

export function ReplySection({ article, qna, signedIn }: { article: ArticleItem; qna: boolean; signedIn: boolean }) {
  const replies = repliesOf(article)
  const label = qna ? '추가 문의' : '댓글'
  const here = `/articles/${article.id}`
  return (
    <section id="replies" aria-label={qna ? '답변' : '댓글'} className="scroll-mt-24 border-t border-white/25 py-8">
      <h2 className="flex items-baseline gap-3">
        <span className="font-display text-3xl leading-none">{qna ? <>답<span className="text-accent">변</span></> : <>댓<span className="text-accent">글</span></>}</span>
        <span className="font-mono text-xs text-paper/45">[{String(replies.length).padStart(2, '0')}]</span>
      </h2>
      {replies.length === 0 ? (
        <p className="mt-6 border border-dashed border-white/20 p-6 text-center text-sm text-paper/50">{qna ? '아직 답변이 없어요. 운영진이 확인하고 답해 드릴게요.' : '아직 댓글이 없어요.'}</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {replies.map((reply) => {
            const answer = qna && isOperatorAnswer(article, reply)
            return (
              <li key={reply.id} className={answer ? 'border-l-4 border-accent bg-accent/[0.07] p-4 sm:p-5' : 'border-b border-white/10 pb-4'}>
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[0.7rem] text-paper/50">
                  {answer ? <span className="bg-accent px-1.5 py-0.5 font-medium text-ink">운영진 답변</span> : <span className="text-paper/70">{qna ? '추가 문의' : reply.maskedAuthor ?? '회원'}</span>}
                  <span>{formatEventDate(reply.createdDate)}</span>
                </p>
                <p className="mt-2 whitespace-pre-line break-words leading-7">{decodeEntities(reply.content ?? '')}</p>
              </li>
            )
          })}
        </ul>
      )}
      {signedIn ? (
        <ReplyForm action={createReply.bind(null, article.id)} label={label} />
      ) : qna ? null : (
        <Link href={`/sign-in?next=${encodeURIComponent(`${here}#replies`)}`} className="mt-6 inline-block border border-white/20 px-5 py-3 font-mono text-xs uppercase tracking-wider hover:border-accent hover:text-accent">로그인하고 댓글 쓰기</Link>
      )}
    </section>
  )
}
