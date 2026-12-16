// 교통량 조사 프로그램 결과표(엑셀)를 대시보드용 데이터로 바꾸는 파서입니다.
//
// 엑셀을 "행 배열"(rows[행][열])로 읽은 뒤 이 함수에 넘기면 됩니다.
// 브라우저(엑셀 불러오기 버튼)와 변환 스크립트(scripts/traffic-import.mjs)가
// 똑같이 이 파일을 쓰므로, 결과표 양식이 바뀌면 여기만 고치면 됩니다.
//
// 이 파일은 다른 파일을 import 하지 않습니다. (Node에서 바로 실행하기 위해)

export type Cell = string | number | boolean | Date | null | undefined;

export type VehicleType = {
  key: string; // v0, v1 ...
  label: string; // "화물 2.5t 미만"
  short: string; // "2.5t 미만"
  group: string; // "화물"
};

export type Route = {
  no: number; // 1
  code: string; // "1번"
  name: string; // "C1 상행 합류"
  camera: string; // "C1"
  movement: string; // "직진"
  from: string; // 진입 변
  to: string; // 진출 변
};

export type TrafficDataset = {
  id: string;
  title: string;
  meta: {
    intersection: string;
    surveyDate: string;
    terrain: string;
    interval: string;
    classification: string;
    period: string;
    footnote: string;
  };
  vehicles: VehicleType[];
  routes: Route[];
  times: string[]; // "07:00~07:05"
  counts: number[][][]; // [경로][시간][차종]
  totals: number[][]; // [경로][시간]
  pcu: number[][]; // [경로][시간]
  warnings: string[];
};

const TIME_RE = /^\s*(\d{1,2}):(\d{2})\s*~\s*(\d{1,2}):(\d{2})\s*$/;

function text(v: Cell): string {
  if (v === null || v === undefined) return "";
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  return String(v)
    .replace(/~\s*\r?\n\s*/g, "~")
    .replace(/\r?\n/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function num(v: Cell): number {
  if (typeof v === "number") return v;
  const n = Number(text(v).replace(/,/g, ""));
  return Number.isFinite(n) ? n : 0;
}

function pad(t: string): string {
  const m = TIME_RE.exec(t);
  if (!m) return t;
  const h = (s: string) => s.padStart(2, "0");
  return `${h(m[1])}:${m[2]}~${h(m[3])}:${m[4]}`;
}

/** 라벨 옆 칸의 값을 찾습니다. 예: "교차로명" → "문흥 JC" */
function findLabel(rows: Cell[][], label: string): string {
  for (const row of rows.slice(0, 30)) {
    for (let c = 0; c < row.length; c++) {
      if (text(row[c]) === label) {
        for (let k = c + 1; k < Math.min(row.length, c + 4); k++) {
          const v = text(row[k]);
          if (v) return v;
        }
      }
    }
  }
  return "";
}

export function slugify(s: string): string {
  return (
    s
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^0-9a-z가-힣\-]/g, "")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "") || "dataset"
  );
}

export function parseTrafficRows(rows: Cell[][]): TrafficDataset {
  const warnings: string[] = [];
  const row = (r: number) => rows[r] ?? [];

  // 1) 머리글 정보
  const intersection = findLabel(rows, "교차로명") || "교차로";
  const surveyDate = findLabel(rows, "조사일");
  const meta = {
    intersection,
    surveyDate,
    terrain: findLabel(rows, "지형"),
    interval: findLabel(rows, "집계 단위") || "5분",
    classification: findLabel(rows, "차종 분류"),
    period: findLabel(rows, "조사 구간"),
    footnote: "",
  };
  for (let r = rows.length - 1; r >= Math.max(0, rows.length - 10); r--) {
    const t = text(row(r)[0]);
    if (t.startsWith("※") && t.includes("PHF")) meta.footnote = t;
  }

  // 2) 경로 대조표 (번호 | 경로명 | 이동 | 진입 변 | 진출 변)
  const routes: Route[] = [];
  const refHeader = rows.findIndex((r) => text(r[0]) === "번호" && text(r[1]) === "경로명");
  if (refHeader >= 0) {
    const hdr = row(refHeader).map(text);
    const col = (name: string) => hdr.indexOf(name);
    for (let r = refHeader + 1; r < rows.length; r++) {
      const code = text(row(r)[0]);
      const m = /^(\d+)\s*번$/.exec(code);
      if (!m) break;
      const name = text(row(r)[col("경로명")]);
      routes.push({
        no: Number(m[1]),
        code,
        name,
        camera: (/^(C\d+)/i.exec(name)?.[1] ?? "").toUpperCase(),
        movement: col("이동") >= 0 ? text(row(r)[col("이동")]) : "",
        from: col("진입 변") >= 0 ? text(row(r)[col("진입 변")]) : "",
        to: col("진출 변") >= 0 ? text(row(r)[col("진출 변")]) : "",
      });
    }
  }

  // 3) 경로별 블록: "시간대" 머리글 행을 찾고, 그 아래 5분 단위 행을 읽습니다.
  let vehicles: VehicleType[] = [];
  let totalCol = -1;
  let pcuCol = -1;
  const blocks: { title: string; times: string[]; counts: number[][]; totals: number[]; pcu: number[] }[] = [];
  let grandTotal: number | null = null;

  for (let r = 0; r < rows.length; r++) {
    if (text(row(r)[1]) !== "시간대") continue;
    const title = text(row(r)[2]);

    // 차종 머리글: 다음 두 행 (대분류 / 소분류)
    const g = row(r + 1).map(text);
    const s = row(r + 2).map(text);
    totalCol = g.indexOf("합계");
    pcuCol = g.indexOf("PCU");
    if (totalCol < 0) {
      warnings.push(`${r + 1}행: '합계' 열을 찾지 못했습니다.`);
      continue;
    }
    const vt: VehicleType[] = [];
    let group = "";
    for (let c = 2; c < totalCol; c++) {
      if (g[c]) group = g[c];
      const sub = s[c] ?? "";
      vt.push({
        key: `v${c - 2}`,
        label: sub ? `${group} ${sub}` : group,
        short: sub || group,
        group,
      });
    }
    if (!vehicles.length) vehicles = vt;

    if (/전체\s*합계/.test(title)) {
      for (let k = r + 3; k < Math.min(rows.length, r + 8); k++) {
        if (/전체\s*합계/.test(text(row(k)[0]))) {
          grandTotal = num(row(k)[totalCol]);
          break;
        }
      }
      continue;
    }

    const block = { title, times: [] as string[], counts: [] as number[][], totals: [] as number[], pcu: [] as number[] };
    for (let k = r + 3; k < rows.length; k++) {
      const b = text(row(k)[1]);
      if (text(row(k)[1]) === "시간대" || /합계$/.test(b)) break;
      if (!TIME_RE.test(b)) continue; // 소계(계), 분석교통량 행은 건너뜀
      const cells = row(k);
      const counts = vehicles.map((_, i) => num(cells[2 + i]));
      const sum = counts.reduce((a, v) => a + v, 0);
      const total = num(cells[totalCol]);
      if (total !== sum) warnings.push(`${k + 1}행(${b}): 차종 합 ${sum} ≠ 합계 ${total}`);
      block.times.push(pad(b));
      block.counts.push(counts);
      block.totals.push(total);
      block.pcu.push(pcuCol >= 0 ? num(cells[pcuCol]) : 0);
    }
    blocks.push(block);
  }

  if (!blocks.length) {
    throw new Error("결과표에서 '시간대' 머리글이 있는 경로 블록을 찾지 못했습니다. 양식을 확인해 주세요.");
  }

  // 경로 대조표가 없으면 블록 제목으로 경로를 만듭니다.
  blocks.forEach((b, i) => {
    const m = /^(\d+)\s*번\s*(.+?)(?:\s*\((.+)→(.+)\))?$/.exec(b.title);
    const no = m ? Number(m[1]) : i + 1;
    if (!routes.find((rt) => rt.no === no)) {
      const name = m ? m[2].trim() : b.title;
      routes.push({
        no,
        code: `${no}번`,
        name,
        camera: (/^(C\d+)/i.exec(name)?.[1] ?? "").toUpperCase(),
        movement: "",
        from: m?.[3]?.trim() ?? "",
        to: m?.[4]?.trim() ?? "",
      });
    }
  });
  routes.sort((a, b) => a.no - b.no);

  // 블록 순서를 경로 번호에 맞춥니다.
  const blockByNo = new Map<number, (typeof blocks)[number]>();
  blocks.forEach((b, i) => {
    const m = /^(\d+)\s*번/.exec(b.title);
    blockByNo.set(m ? Number(m[1]) : i + 1, b);
  });
  const usedRoutes = routes.filter((rt) => blockByNo.has(rt.no));

  const times = blockByNo.get(usedRoutes[0].no)!.times;
  for (const rt of usedRoutes) {
    const b = blockByNo.get(rt.no)!;
    if (b.times.join() !== times.join()) {
      warnings.push(`${rt.code} ${rt.name}: 시간대 구성이 다른 경로와 다릅니다.`);
    }
  }

  const counts = usedRoutes.map((rt) => {
    const b = blockByNo.get(rt.no)!;
    return times.map((t) => {
      const i = b.times.indexOf(t);
      return i >= 0 ? b.counts[i] : vehicles.map(() => 0);
    });
  });
  const totals = usedRoutes.map((rt) => {
    const b = blockByNo.get(rt.no)!;
    return times.map((t) => b.totals[b.times.indexOf(t)] ?? 0);
  });
  const pcu = usedRoutes.map((rt) => {
    const b = blockByNo.get(rt.no)!;
    return times.map((t) => b.pcu[b.times.indexOf(t)] ?? 0);
  });

  const sumAll = totals.flat().reduce((a, v) => a + v, 0);
  if (grandTotal !== null && grandTotal !== sumAll) {
    warnings.push(`전체 합계 ${grandTotal}와 경로별 합 ${sumAll}이 다릅니다.`);
  }

  const date = surveyDate.replace(/\D/g, "");
  return {
    id: slugify(`${intersection}-${date}`),
    title: `${intersection} ${surveyDate}`.trim(),
    meta,
    vehicles,
    routes: usedRoutes,
    times,
    counts,
    totals,
    pcu,
    warnings,
  };
}
