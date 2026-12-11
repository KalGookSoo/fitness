import type { Metadata } from 'next'

export const metadata: Metadata = { title: '개인정보 처리방침' }

const sections: { title: string; body: React.ReactNode }[] = [
  { title: '1. 수집 항목과 목적', body: <p>네이버 로그인으로 <strong>이메일 주소</strong>를 받아 회원을 구분하고 계정을 만드는 데 씁니다. 이용 중에 작성한 글과 접속 기록(IP 주소, 일시)이 함께 저장될 수 있습니다.</p> },
  { title: '2. 보유 기간', body: <p>회원 탈퇴 또는 목적을 달성하면 지체 없이 파기합니다. 법령에 따라 보관해야 하는 정보는 그 기간 동안만 보관합니다.</p> },
  { title: '3. 제3자 제공', body: <p>이용자의 동의 없이 개인정보를 제3자에게 제공하지 않습니다.</p> },
  { title: '4. 이용자의 권리와 문의', body: <p>언제든 개인정보 조회와 삭제를 요청할 수 있습니다. 문의는 사이트의 1:1 문의로 남겨 주세요. 네이버 계정 연결은 네이버 내정보 &gt; 보안설정 &gt; 외부 사이트 연결에서 해제할 수 있습니다.</p> },
]

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-14">
      <p className="bracket font-mono text-[0.7rem] uppercase tracking-wider text-paper/45">Privacy</p>
      <h1 className="mt-4 font-display text-[clamp(2.4rem,10vw,4rem)] leading-[0.95]">개인정보<br /><span className="text-accent">처리방침</span></h1>
      <p className="mt-5 text-sm text-paper/55">프리웨이트 연구소는 이용자의 개인정보를 소중히 다루며, 서비스에 꼭 필요한 이메일 주소만 받습니다.</p>
      <div className="mt-10 divide-y divide-white/10 border-y border-white/25 text-sm leading-7 text-paper/75 [&_strong]:text-paper [&_ul]:list-disc [&_ul]:pl-5">
        {sections.map((section) => (
          <section key={section.title} className="py-6">
            <h2 className="mb-2 text-base font-bold text-paper">{section.title}</h2>
            {section.body}
          </section>
        ))}
      </div>
    </main>
  )
}
