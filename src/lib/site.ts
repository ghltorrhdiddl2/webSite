// 사이트 전체에서 쓰는 회사 정보와 메뉴입니다.
// 주소·이메일 등이 바뀌면 이 파일만 고치면 모든 페이지에 반영됩니다.

export const company = {
  name: "주식회사 아이큐온",
  nameEn: "AIQon Co., Ltd.",
  ceo: "박제진",
  bizNumber: "307-87-03286",
  address:
    "전남광주통합특별시 북구 자미로6번길 45 (중흥동, 빛고을창업스테이션) 409호, 410호",
  email: "aiqon.corp@gmail.com",
};

export const navItems = [
  { href: "/company", label: "회사소개" },
  { href: "/business", label: "사업분야" },
  { href: "/solution", label: "제품·솔루션" },
  { href: "/traffic", label: "교통량 대시보드" },
  { href: "/news", label: "소식" },
  { href: "/contact", label: "문의하기" },
];
