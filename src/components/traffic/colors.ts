// 데이터 색상. 순서를 바꾸면 색약 구분이 나빠질 수 있으니 그대로 두세요.
// (색상 검증: 인접한 색끼리 색약 시뮬레이션 ΔE ≥ 8)

/** 경로 1~8번 색 (경로 번호 순서대로 고정) */
export const ROUTE_COLORS = [
  "#257de0", // 1 파랑
  "#f47230", // 2 주황
  "#00b894", // 3 청록
  "#f2a600", // 4 노랑
  "#ee7fac", // 5 분홍
  "#008a17", // 6 초록
  "#6a4ce2", // 7 보라
  "#ec4647", // 8 빨강
];

export function routeColor(index: number): string {
  return ROUTE_COLORS[index % ROUTE_COLORS.length];
}

/** 차종 대분류 색 */
export const GROUP_COLORS: Record<string, string> = {
  승용차: "#6a4ce2",
  버스: "#f2a600",
  화물: "#ec4647",
  트레일러: "#00b894",
};

/** 히트맵용 한 가지 색(파랑) 단계: 옅음 → 진함 */
export const SEQ_BLUE = [
  "#cce3fd", "#b6d5f8", "#9dc8f7", "#84b9f3", "#6aabf1", "#519ced",
  "#338ced", "#257de0", "#2370cd", "#1b64be", "#1757ac", "#0f4a96", "#0e3d7e",
];

export function seqColor(t: number): string {
  const i = Math.max(0, Math.min(SEQ_BLUE.length - 1, Math.round(t * (SEQ_BLUE.length - 1))));
  return SEQ_BLUE[i];
}

export const INK = {
  primary: "#191919",
  secondary: "#666666",
  grid: "#e7e7e7",
  axis: "#c2c2c2",
};
