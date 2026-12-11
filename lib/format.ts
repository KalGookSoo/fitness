const dateFormat = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', month: 'numeric', day: 'numeric' })
const eventFormat = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', month: 'long', day: 'numeric', weekday: 'short', hour: 'numeric', minute: '2-digit' })

/** seesaw-api의 LocalDateTime(시간대 없음, 한국 시간)을 Date로. */
function parseLocal(value: string): Date {
  return new Date(/[zZ]|[+-]\d\d:\d\d$/.test(value) ? value : `${value}+09:00`)
}

export function formatShortDate(value: string | null): string {
  return value ? dateFormat.format(parseLocal(value)) : ''
}

export function formatEventDate(value: string | null): string {
  return value ? eventFormat.format(parseLocal(value)) : ''
}

/** 날짜 상자에 쓰는 월·일 */
export function monthDay(value: string | null): { month: string; day: string } {
  if (!value) return { month: '', day: '' }
  const date = parseLocal(value)
  const parts = Object.fromEntries(new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', month: 'numeric', day: 'numeric' }).formatToParts(date).map((part) => [part.type, part.value]))
  return { month: `${parts.month}월`, day: parts.day ?? '' }
}
