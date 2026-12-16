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
