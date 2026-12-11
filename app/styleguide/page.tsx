import type { Metadata } from 'next'
import './tactile.css'

export const metadata: Metadata = { title: '스타일가이드', robots: { index: false } }

const colors = [
  ['바탕 (사이트 배경색)', '#1A1A1A'], ['올라온 표면', '#202020'], ['파인 표면', '#151515'], ['눌린 표면', '#121212'],
  ['포인트 (사이트 메인 컬러)', '#C8643C'], ['포인트 hover', '#D2724A'], ['포인트 pressed', '#A8522F'], ['포인트 위 글자', '#FFF6F0'],
  ['글자 1', '#E8E6E3'], ['글자 2', '#A3A09B'], ['글자 3', '#6E6B67'], ['성공', '#5A9E6F'], ['위험', '#C8503C'], ['주의', '#C8963C'],
] as const
const surfaces = [['Base', 't-surface-base', '위 -2 / 아래 2, 흐림 4'], ['Raised', 't-surface-raised', '위 -2 / 아래 4, 흐림 8'], ['Inset', 't-surface-inset', '안쪽 2, 흐림 4'], ['Pressed', 't-surface-pressed', '안쪽 4, 흐림 8']] as const
const elevations = [['1 살짝 뜸', 'y 2 · 흐림 4', '--t-elev-1'], ['2 카드', 'y 4 · 흐림 8', '--t-elev-2'], ['3 메뉴·팝업', 'y 6 · 흐림 12', '--t-elev-3'], ['4 토스트', 'y 8 · 흐림 16', '--t-elev-4'], ['5 모달', 'y 10 · 흐림 32', '--t-elev-5']] as const
const radii = [['Small', '0.25rem', '--t-r-sm'], ['Medium', '0.5rem', '--t-r-md'], ['Large', '1rem', '--t-r-lg'], ['Full', '9999px', '--t-r-full']] as const
const spacing = [2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64]
const type = [['제목 1', '1.5rem · 700'], ['제목 2', '1.125rem · 600'], ['본문', '1rem · 400'], ['본문 강조', '1rem · 600'], ['보조', '0.75rem · 400']] as const

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-white/[0.06] pt-6">
      <h2 className="t-label uppercase">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  )
}

function Icon({ d }: { d: string }) {
  return <svg aria-hidden="true" viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
}

/** 촉감형(뉴스큐어모피즘) 스타일가이드. 화면 적용 전에 토큰과 컴포넌트를 확인하는 페이지 */
export default function StyleguidePage() {
  return (
    <main className="tactile flex-1">
      <div className="mx-auto max-w-[70rem] space-y-8 px-4 py-8 md:px-8 xl:py-12">
        <header>
          <p className="t-label uppercase">Free Weight Labs · Tactile System</p>
          <h1 className="t-h1 mt-2">스타일가이드</h1>
          <p className="mt-2 text-[var(--t-text-2)]">크기·여백·너비는 rem으로 쓰고, 모바일 루트 16px에서 짝수 px가 되게 잡습니다(선 1px만 예외). 모바일 → 태블릿(768px, 루트 14px) → PC(1280px) 3단계, 320px부터 지원.</p>
        </header>

        <Section title="색">
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-7">
            {colors.map(([name, hex]) => (
              <li key={hex} className="t-card p-2">
                <span className="block h-12 rounded-[0.5rem]" style={{ background: hex, boxShadow: 'inset 0 1px 0 rgb(255 255 255 / .06)' }} />
                <span className="mt-2 block text-[0.75rem] leading-[1.125rem] text-[var(--t-text-2)]">{name}</span>
                <span className="block font-mono text-[0.75rem] leading-[1.125rem]">{hex}</span>
              </li>
            ))}
          </ul>
        </Section>

        <div className="grid gap-8 md:grid-cols-2">
          <Section title="표면 4단계">
            <ul className="grid grid-cols-2 gap-4">
              {surfaces.map(([name, cls, note]) => (
                <li key={name}><div className={`${cls} h-20 rounded-[1rem]`} /><p className="mt-2 font-semibold">{name}</p><p className="text-[0.75rem] leading-[1.125rem] text-[var(--t-text-3)]">{note}</p></li>
              ))}
            </ul>
          </Section>
          <Section title="엘리베이션 5단계">
            <ul className="space-y-3">
              {elevations.map(([name, note, token]) => (
                <li key={name} className="flex h-10 items-center justify-between rounded-[0.5rem] bg-[var(--t-raised)] px-4" style={{ boxShadow: `var(${token})` }}>
                  <span className="text-[0.75rem] font-semibold">Level {name}</span><span className="text-[0.75rem] text-[var(--t-text-3)]">{note}</span>
                </li>
              ))}
            </ul>
          </Section>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          <Section title="곡률">
            <ul className="flex flex-wrap gap-4">
              {radii.map(([name, value, token]) => (
                <li key={name} className="text-center"><div className="t-surface-raised size-16" style={{ borderRadius: `var(${token})` }} /><p className="mt-2 text-[0.75rem] leading-[1.125rem]">{name}</p><p className="text-[0.75rem] leading-[1.125rem] text-[var(--t-text-3)]">{value}</p></li>
              ))}
            </ul>
          </Section>
          <Section title="간격 (rem, 모바일 기준 px)">
            <ul className="space-y-2">
              {spacing.map((size) => (
                <li key={size} className="flex items-center gap-3"><span className="w-8 text-right font-mono text-[0.75rem] text-[var(--t-text-3)]">{size}</span><span className="h-2 rounded-full bg-[var(--t-accent)]" style={{ width: size * 2 }} /></li>
              ))}
            </ul>
          </Section>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          <Section title="글자 (Noto Sans KR 한 종류)">
            <ul className="space-y-3">
              <li className="flex items-baseline justify-between gap-4"><span className="t-h1">오늘의 운동 기록</span><span className="shrink-0 text-[0.75rem] text-[var(--t-text-3)]">{type[0][1]}</span></li>
              <li className="flex items-baseline justify-between gap-4"><span className="t-h2">최근 글</span><span className="shrink-0 text-[0.75rem] text-[var(--t-text-3)]">{type[1][1]}</span></li>
              <li className="flex items-baseline justify-between gap-4"><span>스쿼트 5x5 3주차 기록</span><span className="shrink-0 text-[0.75rem] text-[var(--t-text-3)]">{type[2][1]}</span></li>
              <li className="flex items-baseline justify-between gap-4"><span className="font-semibold">운영진 답변</span><span className="shrink-0 text-[0.75rem] text-[var(--t-text-3)]">{type[3][1]}</span></li>
              <li className="flex items-baseline justify-between gap-4"><span className="text-[0.75rem] leading-[1.125rem] text-[var(--t-text-2)]">12월 11일 · fr***</span><span className="shrink-0 text-[0.75rem] text-[var(--t-text-3)]">{type[4][1]}</span></li>
            </ul>
          </Section>
          <Section title="화면 단계">
            <ul className="t-list">
              <li className="t-row justify-between"><span>모바일</span><span className="text-[0.75rem] text-[var(--t-text-3)]">320px ~ · 루트 16px · 여백 1rem</span></li>
              <li className="t-row justify-between"><span>태블릿</span><span className="text-[0.75rem] text-[var(--t-text-3)]">768px ~ · 루트 14px · 여백 2rem</span></li>
              <li className="t-row justify-between"><span>PC</span><span className="text-[0.75rem] text-[var(--t-text-3)]">1280px ~ · 최대 80rem</span></li>
            </ul>
          </Section>
        </div>

        <Section title="버튼">
          <div className="flex flex-wrap items-center gap-3">
            <button className="t-btn t-btn-primary">올리기</button>
            <button className="t-btn t-btn-primary is-pressed">눌림</button>
            <button className="t-btn">취소</button>
            <button className="t-btn is-pressed">눌림</button>
            <button className="t-btn" disabled>비활성</button>
            <button className="t-btn t-btn-sm">작은 버튼</button>
          </div>
        </Section>

        <div className="grid gap-8 md:grid-cols-2">
          <Section title="입력">
            <div className="space-y-3">
              <input className="t-field" placeholder="제목 (30자까지)" />
              <input className="t-field" defaultValue="포커스된 입력" autoFocus />
              <div><input className="t-field is-error" defaultValue="잘못된 값" /><p className="mt-2 text-[0.75rem] leading-[1.125rem] text-[#e2806c]">제목을 입력해 주세요.</p></div>
            </div>
          </Section>
          <Section title="선택">
            <div className="flex flex-wrap items-center gap-6">
              <span className="flex items-center gap-2"><span className="t-check is-on"><Icon d="m5 10 3 3 7-7" /></span>공지로 올리기</span>
              <span className="flex items-center gap-2"><span className="t-check" />알림 받기</span>
              <span className="flex items-center gap-2"><span className="t-switch is-on" />켜짐</span>
              <span className="flex items-center gap-2"><span className="t-switch" />꺼짐</span>
            </div>
          </Section>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          <Section title="탭 · 페이지">
            <div className="space-y-4">
              <div className="t-tabs"><button className="t-tab is-active">전체</button><button className="t-tab">운동 기록</button><button className="t-tab">질문</button></div>
              <div className="flex items-center gap-2"><button className="t-btn t-btn-sm">이전</button><span className="t-page">1</span><span className="t-page is-active">2</span><span className="t-page">3</span><button className="t-btn t-btn-sm">다음</button></div>
            </div>
          </Section>
          <Section title="배지 · 아이콘 (선 1.5)">
            <div className="flex flex-wrap items-center gap-2">
              <span className="t-badge t-badge-accent">답변 완료</span><span className="t-badge t-badge-muted">답변 대기</span><span className="t-badge t-badge-success">모집 중</span><span className="t-badge t-badge-danger">마감</span>
            </div>
            <div className="mt-4 flex gap-4 text-[var(--t-accent)]">
              <Icon d="M8.5 15a6.5 6.5 0 1 1 0-13 6.5 6.5 0 0 1 0 13ZM18 18l-4.5-4.5" />
              <Icon d="M10 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM3 18a7 7 0 0 1 14 0" />
              <Icon d="M4 6h12M4 10h12M4 14h8" />
              <Icon d="M10 3v14M3 10h14" />
            </div>
          </Section>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          <Section title="카드 · 목록">
            <div className="t-card p-4">
              <span className="t-badge t-badge-accent">#파워리프팅</span>
              <p className="t-h2 mt-3">데드리프트 140kg 3x3</p>
              <p className="mt-1 text-[var(--t-text-2)]">그립이 먼저 풀렸어요. 다음엔 스트랩을 써 볼게요.</p>
              <button className="t-btn t-btn-primary t-btn-sm mt-4">자세히 보기</button>
            </div>
            <ul className="t-list mt-4">
              {['스쿼트 5x5 3주차 기록', '벤치프레스 정체기 질문', '홈짐 랙 추천해 주세요'].map((title, index) => (
                <li key={title} className="t-row"><span className="min-w-0 flex-1"><span className="block truncate">{title}</span><span className="block text-[0.75rem] leading-[1.125rem] text-[var(--t-text-3)]">운동 기록 · 12. {11 + index}.</span></span><Icon d="m8 5 5 5-5 5" /></li>
              ))}
            </ul>
          </Section>
          <Section title="피드백">
            <div className="space-y-3">
              <div className="t-alert"><Icon d="M10 3 2 17h16L10 3ZM10 8v4M10 14.5v.01" />서버 점검이 예정돼 있어요.</div>
              <div className="t-toast"><span>글을 올렸어요.</span><button className="text-[var(--t-text-3)]" aria-label="닫기"><Icon d="m5 5 10 10M15 5 5 15" /></button></div>
              <div><div className="flex justify-between text-[0.75rem] leading-[1.125rem] text-[var(--t-text-2)]"><span>사진 올리는 중</span><span>64%</span></div><div className="t-progress mt-2"><span style={{ width: '64%' }} /></div></div>
              <div className="t-surface-inset rounded-[1rem] px-4 py-8 text-center"><p className="font-semibold">아직 글이 없어요</p><p className="mt-1 text-[0.75rem] leading-[1.125rem] text-[var(--t-text-3)]">첫 글을 남겨 보세요.</p><button className="t-btn t-btn-sm mt-4">글쓰기</button></div>
            </div>
          </Section>
        </div>
      </div>
    </main>
  )
}
