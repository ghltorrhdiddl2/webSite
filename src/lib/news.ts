// 소식(공지사항) 목록입니다.
// 지금은 이 파일에 직접 적어 두고, 나중에 DB(Supabase)를 연결하면
// 이 배열 대신 DB에서 불러오도록 바꾸면 됩니다.

export type NewsItem = {
  date: string; // YYYY.MM.DD
  category: "공지" | "보도" | "소식";
  title: string;
  summary: string;
};

export const news: NewsItem[] = [
  {
    date: "2025.07.28",
    category: "공지",
    title: "아이큐온 홈페이지를 오픈했습니다",
    summary: "(주)아이큐온에 오신 것을 환영합니다. 새로운 소식을 이곳에서 전해드립니다.",
  },
  {
    date: "2025.04.25",
    category: "소식",
    title: "교통영상분석 관련 특허 3건 출원",
    summary: "AI 기반 교통영상분석 기술에 대한 특허 3건을 출원했습니다.",
  },
  {
    date: "2025.03.24",
    category: "소식",
    title: "기업부설연구소 설립",
    summary: "AI 교통 데이터 연구 역량 강화를 위해 기업부설연구소를 설립했습니다.",
  },
  {
    date: "2024.10.08",
    category: "소식",
    title: "벤처기업 인증 획득",
    summary: "기술력과 성장성을 인정받아 벤처기업으로 인증받았습니다.",
  },
  {
    date: "2024.10.01",
    category: "소식",
    title: "TIPS 국가연구개발사업 선정",
    summary: "민간투자주도형 기술창업지원(TIPS) 국가연구개발사업에 선정되었습니다.",
  },
];
