# 아이큐온(AIQon) 회사 홈페이지

Next.js + Tailwind CSS로 만든 (주)아이큐온 회사 소개 사이트입니다.

## 1. 내 컴퓨터에서 실행하기

처음 한 번만 설치하세요.
- [Node.js](https://nodejs.org) (LTS 버전)
- [VS Code](https://code.visualstudio.com)
- [Git](https://git-scm.com)

터미널(VS Code에서 `Ctrl + \``)을 열고 아래를 순서대로 입력합니다.

```bash
git clone https://github.com/ghltorrhdiddl2/webSite.git
cd webSite
npm install      # 필요한 부품 설치 (처음 한 번)
npm run dev      # 개발 서버 실행
```

브라우저에서 http://localhost:3000 을 열면 사이트가 보입니다.
파일을 수정하고 저장하면 화면이 자동으로 바뀝니다. 끄려면 터미널에서 `Ctrl + C`.

## 2. 어디를 고치면 되나요?

| 바꾸고 싶은 것 | 파일 |
| --- | --- |
| 회사 컬러 | `src/app/globals.css` (`--color-brand` 등) |
| 회사 주소·이메일·메뉴 | `src/lib/site.ts` |
| 소식(공지) 글 | `src/lib/news.ts` |
| 메인 화면 | `src/app/page.tsx` |
| 회사소개 / 사업분야 / 제품·솔루션 / 소식 / 문의하기 | `src/app/company`, `business`, `solution`, `news`, `contact` 폴더의 `page.tsx` |
| 로고 이미지 | `public/logo.png`, `public/logo-white.png` |
| 위아래 공통 영역 | `src/components/Header.tsx`, `Footer.tsx` |

## 3. 구조 한눈에 보기

```
화면(프론트엔드)            백엔드(API)                    DB
src/app/**/page.tsx  →  src/app/api/contact/route.ts  →  (다음 단계: Supabase)
```

- **화면**: `src/app` 아래 폴더 하나가 페이지 하나입니다. (`src/app/company/page.tsx` → `/company`)
- **백엔드**: `src/app/api/contact/route.ts`가 문의 폼 내용을 받습니다. 지금은 확인만 하고 저장하지 않습니다.
- **DB**: 문의 저장·공지 관리가 필요해지면 `route.ts`의 `TODO` 위치에 Supabase 저장 코드를 넣습니다.

## 4. 인터넷에 공개하기 (Vercel)

1. https://vercel.com 에 GitHub 계정으로 가입합니다.
2. **Add New → Project**에서 `webSite` 저장소를 고르고 **Deploy**를 누릅니다. 설정은 그대로 두면 됩니다.
3. 1~2분 뒤 `xxx.vercel.app` 주소가 생깁니다. 이후 `main` 브랜치에 코드가 올라갈 때마다 자동으로 갱신됩니다.
4. 도메인 연결: Vercel 프로젝트 → **Settings → Domains**에서 `aiqon.kr`을 추가하고, 안내되는 DNS 값을 도메인 구입처(가비아, 카페24 등)에 입력합니다.

## 5. 교통량 대시보드 (`/traffic`)

교통량 조사 프로그램의 결과표(엑셀)를 **개요 · 지도 · 경로/차종 · 데이터** 4개 탭으로 보여주는 화면입니다.

### 새 결과표 보기 — 두 가지 방법

1. **잠깐 확인만**: 대시보드 오른쪽 위 **결과표 엑셀 불러오기** 버튼으로 `.xlsx`를 고릅니다.
   파일은 브라우저 안에서만 읽고 서버로 보내지 않으며, 새로고침하면 사라집니다.
2. **사이트에 계속 올려두기**: 아래 명령을 실행하고 커밋·푸시합니다. (Node.js 22.18 이상)

   ```bash
   npm run traffic:import -- "문흥 JC 통합.xlsx" --id munheung-jc-20261202
   ```

   `public/traffic/<id>.json`이 생기고 `public/traffic/datasets.json` 목록 맨 위에 추가됩니다.
   목록에 2개 이상 있으면 대시보드에 데이터 선택 상자가 나타납니다.
   합계가 맞지 않는 행 등 확인할 부분이 있으면 실행 결과에 ⚠ 로 표시됩니다.

결과표 양식(머리글 · 경로 대조표 · `시간대` 머리글이 있는 경로 블록)이 같으면 교차로·경로 수·시간대가 달라도 읽습니다.

### 지도에 새 교차로 추가하기

결과표에는 좌표가 없어서 교차로마다 `src/lib/traffic/geo.ts`에 한 번 등록합니다.
키는 결과표 `교차로명`에서 공백을 뺀 값(예: `문흥JC`)이고, 경로 번호별 좌표(진행 방향 순서)와 카메라 위치를 넣습니다.
등록하지 않은 교차로는 지도 탭에 안내 문구만 나오고 나머지 탭은 그대로 동작합니다.

| 바꾸고 싶은 것 | 파일 |
| --- | --- |
| 결과표 읽는 방식 | `src/lib/traffic/parse.ts` |
| 첨두시간 · PHF · 중대형차 정의 | `src/lib/traffic/analyze.ts` |
| 지도 좌표 · 카메라 위치 | `src/lib/traffic/geo.ts` |
| 화면(탭별) | `src/components/traffic/*Tab.tsx` |
| 그래프 색 | `src/components/traffic/colors.ts` |
