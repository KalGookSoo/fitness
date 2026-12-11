import type { Metadata } from 'next'

export const metadata: Metadata = { title: '개인정보 처리방침' }

const sections: { title: string; body: React.ReactNode }[] = [
  { title: '1. 수집하는 개인정보', body: <p>네이버 로그인을 이용할 때 네이버로부터 <strong>이메일 주소</strong>와 <strong>이름</strong>을 받습니다. 서비스 이용 과정에서 작성한 글·댓글과 접속 기록(IP 주소, 접속 일시)이 함께 저장될 수 있습니다.</p> },
  { title: '2. 이용 목적', body: <ul><li>회원 식별과 계정 생성, 로그인 유지</li><li>게시글·댓글 작성자 표시와 커뮤니티 운영</li><li>부정 이용 방지와 문의 응대</li></ul> },
  { title: '3. 보유 기간', body: <p>회원 탈퇴 또는 이용 목적을 달성하면 지체 없이 파기합니다. 다만 관계 법령에 따라 보관해야 하는 정보는 해당 기간 동안 보관합니다.</p> },
  { title: '4. 제3자 제공과 위탁', body: <p>이용자의 동의 없이 개인정보를 제3자에게 제공하지 않습니다. 서비스 운영을 위해 Seesaw 플랫폼(콘텐츠 관리 시스템)과 호스팅 서비스를 이용합니다.</p> },
  { title: '5. 이용자의 권리', body: <p>이용자는 언제든 자신의 개인정보를 조회하거나 삭제를 요청할 수 있습니다. 네이버 계정의 연결 해제는 네이버 내정보 &gt; 보안설정 &gt; 외부 사이트 연결에서 할 수 있습니다.</p> },
  { title: '6. 문의', body: <p>개인정보 관련 문의는 사이트의 1:1 문의로 남겨 주세요.</p> },
]

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-14">
      <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#9a7300]">Privacy</p>
      <h1 className="mt-3 text-3xl font-black tracking-tight">개인정보 처리방침</h1>
      <p className="mt-3 text-sm text-black/55">프리웨이트 연구소는 이용자의 개인정보를 소중히 다루며, 서비스 제공에 꼭 필요한 정보만 받습니다.</p>
      <div className="mt-10 space-y-8 rounded-3xl border border-black/10 bg-white p-6 text-sm leading-7 text-black/75 sm:p-10 [&_ul]:list-disc [&_ul]:pl-5">
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="mb-2 text-base font-black text-black">{section.title}</h2>
            {section.body}
          </section>
        ))}
      </div>
    </main>
  )
}
