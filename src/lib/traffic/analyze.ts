// 대시보드에서 쓰는 집계 계산 모음입니다.
import type { TrafficDataset } from "./parse";

/** 중·대형차: 버스, 2.5t 이상 화물, 트레일러 전체 (승용차·2.5t 미만 화물 제외) */
export function isHeavy(group: string, short: string): boolean {
  if (group === "승용차") return false;
  if (group === "화물" && /미만/.test(short)) return false;
  return true;
}

export const VEHICLE_GROUP_ORDER = ["승용차", "버스", "화물", "트레일러"];

export function sum(a: number[]): number {
  let s = 0;
  for (const v of a) s += v;
  return s;
}

/** "07:05~07:10" → 시작 시각(분) */
export function startMinutes(t: string): number {
  const [h, m] = t.slice(0, 5).split(":").map(Number);
  return h * 60 + m;
}

export function fmtMin(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** 5분 간격 길이(분) */
export function slotMinutes(d: TrafficDataset): number {
  if (d.times.length < 2) return 5;
  return startMinutes(d.times[1]) - startMinutes(d.times[0]) || 5;
}

/** 선택한 경로들의 시간대별 합계 */
export function seriesTotal(d: TrafficDataset, routeIdx: number[]): number[] {
  return d.times.map((_, t) => sum(routeIdx.map((r) => d.totals[r][t])));
}

export function seriesPcu(d: TrafficDataset, routeIdx: number[]): number[] {
  return d.times.map((_, t) => sum(routeIdx.map((r) => d.pcu[r][t])));
}

/** 정시 단위(07시, 08시…) 묶음: [{ hour, from, to(미포함) }] */
export function hourBins(d: TrafficDataset): { hour: number; label: string; from: number; to: number }[] {
  const bins: { hour: number; label: string; from: number; to: number }[] = [];
  d.times.forEach((t, i) => {
    const h = Math.floor(startMinutes(t) / 60);
    const last = bins[bins.length - 1];
    if (last && last.hour === h) last.to = i + 1;
    else bins.push({ hour: h, label: `${String(h).padStart(2, "0")}시`, from: i, to: i + 1 });
  });
  return bins;
}

/** 시간대 묶음별 합계 */
export function aggregateBins(series: number[], bins: { from: number; to: number }[]): number[] {
  return bins.map((b) => sum(series.slice(b.from, b.to)));
}

/** 연속 1시간(5분씩 이동) 중 교통량이 가장 많은 구간 */
export function peakHour(d: TrafficDataset, series: number[]) {
  const n = Math.max(1, Math.round(60 / slotMinutes(d)));
  let best = -1;
  let bestStart = 0;
  for (let i = 0; i + n <= series.length; i++) {
    const v = sum(series.slice(i, i + n));
    if (v > best) {
      best = v;
      bestStart = i;
    }
  }
  const slice = series.slice(bestStart, bestStart + n);
  const max5 = Math.max(...slice);
  const from = startMinutes(d.times[bestStart]);
  return {
    start: bestStart,
    end: bestStart + n,
    volume: Math.max(best, 0),
    label: `${fmtMin(from)}~${fmtMin(from + n * slotMinutes(d))}`,
    // 결과표와 같은 정의: PHF = 시간 교통량 ÷ (구간 수 × 최대 5분 교통량)
    phf: max5 > 0 ? best / (n * max5) : 0,
  };
}

/** 선택 범위의 차종별 합계 [경로][차종] */
export function vehicleTotals(d: TrafficDataset, routeIdx: number[], from = 0, to = d.times.length): number[] {
  return d.vehicles.map((_, v) => {
    let s = 0;
    for (const r of routeIdx) for (let t = from; t < to; t++) s += d.counts[r][t][v];
    return s;
  });
}

export function groupTotals(d: TrafficDataset, perVehicle: number[]): { group: string; value: number }[] {
  const groups = [...VEHICLE_GROUP_ORDER, ...d.vehicles.map((v) => v.group)].filter(
    (g, i, a) => a.indexOf(g) === i && d.vehicles.some((v) => v.group === g),
  );
  return groups.map((g) => ({
    group: g,
    value: sum(d.vehicles.map((v, i) => (v.group === g ? perVehicle[i] : 0))),
  }));
}

export function heavyShare(d: TrafficDataset, perVehicle: number[]): number {
  const total = sum(perVehicle);
  const heavy = sum(d.vehicles.map((v, i) => (isHeavy(v.group, v.short) ? perVehicle[i] : 0)));
  return total > 0 ? heavy / total : 0;
}

export function routeTotal(d: TrafficDataset, r: number, from = 0, to = d.times.length): number {
  return sum(d.totals[r].slice(from, to));
}

export const nf = new Intl.NumberFormat("ko-KR");
export const pct = (v: number, digits = 1) => `${(v * 100).toFixed(digits)}%`;

/** 5분·15분·1시간 등 원하는 길이로 시간대를 묶습니다. */
export function makeBins(d: TrafficDataset, minutes: number): { label: string; short: string; from: number; to: number }[] {
  const per = Math.max(1, Math.round(minutes / slotMinutes(d)));
  const bins: { label: string; short: string; from: number; to: number }[] = [];
  for (let i = 0; i < d.times.length; i += per) {
    const to = Math.min(d.times.length, i + per);
    const a = startMinutes(d.times[i]);
    const b = startMinutes(d.times[to - 1]) + slotMinutes(d);
    bins.push({ label: `${fmtMin(a)}~${fmtMin(b)}`, short: fmtMin(a), from: i, to });
  }
  return bins;
}
