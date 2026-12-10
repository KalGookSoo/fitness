# 프리웨이트 연구소 (Free Weight Labs)

도메인: [fitness.seesaw.me.kr](https://fitness.seesaw.me.kr)

바벨과 프리 웨이트를 좋아하는 사람들을 위한 운동 커뮤니티 **프리웨이트 연구소**입니다. 오늘의 운동과 PR(개인 최고 기록)을 공유하고, 자세·프로그램을 묻고 답하며, 헬스장과 장비 후기를 나눕니다. 콘크리트 바닥과 노란 원판이 있는 웨어하우스 짐 분위기를 지향합니다.

프리웨이트 연구소는 seesaw 플랫폼의 사이트 중 하나입니다. 계정·게시글·댓글·권한은 공유 백엔드 `seesaw-api`가 관리하고, 이 저장소는 사용자 웹앱만 담당합니다. 사이트 정보와 카테고리는 운영자가 백오피스 `seesaw-console`에서 구성합니다.

> 현재 상태: 프로젝트 골격 단계입니다. 기능은 아직 구현되지 않았습니다.

## 주요 기능(예정)

- 네이버 로그인(OAuth 2.0). 최초 로그인 시 사이트 회원으로 자동 가입
- 카테고리 메뉴, 게시글 목록·검색·상세
- 글 작성(이미지 첨부), 본인 글 수정·삭제, 댓글
- 후순위 검토: 운동 기록 양식, 좋아요·내 활동, 헬스장 지도

자세한 내용은 [유즈케이스](docs/use-cases.md)와 [기능명세서](docs/functional-specification.md)를 참고하세요.

## PWA

홈 화면에 설치할 수 있도록 웹 앱 매니페스트와 아이콘을 제공합니다.

- `app/manifest.ts`: 이름, 테마 색(`#f2b705`), 배경 색(`#ededeb`), 아이콘
- `app/favicon.ico`, `app/icon.svg`, `app/apple-icon.png`: 브라우저·iOS 아이콘(Next.js 파일 규칙)
- `app/opengraph-image.png`: 소셜 미리보기
- `public/icons/`: 매니페스트용 192·512 아이콘과 maskable 아이콘
- 서비스 워커(오프라인·푸시)는 아직 없습니다.

## 기술 구성

- Next.js 16 (App Router), React 19, TypeScript
- Tailwind CSS 4
- 백엔드: seesaw-api (Spring Boot)
- 인증: 네이버 OAuth 2.0 → seesaw-api JWT 쿠키

## 로컬 실행

1. `.env.development`에 아래 환경 변수를 설정합니다. 값은 저장소에 커밋하지 않습니다.
   - `SEESAW_API_BASE_URL`, `SITE_DOMAIN`(`fitness.seesaw.me.kr`)
   - `NEXT_PUBLIC_NAVER_CLIENT_ID`, `NAVER_CLIENT_SECRET`, `NEXT_PUBLIC_NAVER_REDIRECT_URI`
   - (선택) `NEXT_PUBLIC_NAVER_MAPS_CLIENT_ID`, `NAVER_MAPS_CLIENT_SECRET`
2. 네이버 개발자센터에 `http://localhost:3002/oauth2/callback`을 콜백 URL로 등록합니다.
3. seesaw-api를 실행하고 DB에 `fitness.seesaw.me.kr` 사이트가 있는지 확인합니다.
4. `npm install` 후 `npm run dev`를 실행하고 http://localhost:3002 에 접속합니다.

## 배포

Vercel에 배포합니다. Vercel 프로젝트에 위 환경 변수를 설정하고, 운영 콜백 URL `https://fitness.seesaw.me.kr/oauth2/callback`을 네이버 개발자센터에 등록합니다. 운영 API의 쿠키·CORS 정책과 도메인 설정은 배포 환경에서 확인해야 합니다.

## 문서

- [유즈케이스](docs/use-cases.md)
- [기능명세서](docs/functional-specification.md)
- 이슈·PR 템플릿: [.github](.github)
