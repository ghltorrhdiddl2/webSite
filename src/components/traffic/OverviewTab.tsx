"use client";

import { useMemo, useState } from "react";
import type { TrafficDataset } from "@/lib/traffic/parse";
import {
  aggregateBins,
  groupTotals,
  heavyShare,
  makeBins,
  nf,
  peakHour,
  pct,
  routeTotal,
  seriesPcu,
  seriesTotal,
  slotMinutes,
  sum,
  vehicleTotals,
} from "@/lib/traffic/analyze";
import { BarList, Legend, TimeChart } from "./charts";
import { GROUP_COLORS, routeColor } from "./colors";
import { Card, Segmented } from "./ui";

export function RouteChips({
  d,
  selected,
  onChange,
}: {
  d: TrafficDataset;
  selected: number[];
  onChange: (s: number[]) => void;
}) {
  const all = selected.length === d.routes.length;
  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="경로 선택">
      <button
        type="button"
        onClick={() => onChange(d.routes.map((_, i) => i))}
        className={`rounded-full border px-3 py-1.5 text-xs font-medium ${
          all ? "border-ink bg-ink text-white" : "border-gray-300 text-[#666] hover:border-ink"
        }`}
      >
        전체 경로
      </button>
      {d.routes.map((r, i) => {
        const on = selected.includes(i);
        return (
          <button
            key={r.no}
            type="button"
            aria-pressed={on}
            onClick={() => {
              if (all) onChange([i]);
              else if (on) onChange(selected.length === 1 ? d.routes.map((_, k) => k) : selected.filter((k) => k !== i));
              else onChange([...selected, i].sort((a, b) => a - b));
            }}
            className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium ${
              on && !all ? "border-ink bg-white text-ink" : "border-gray-300 text-[#666] hover:border-ink"
            }`}
          >
            <span className="inline-block h-2 w-2 rounded-full" style={{ background: routeColor(i) }} />
            {r.code} {r.name}
          </button>
        );
      })}
    </div>
  );
}

function Kpi({ label, value, unit, sub, wide }: { label: string; value: string; unit?: string; sub?: string; wide?: boolean }) {
  return (
    <div className={`rounded-2xl border border-gray-200 bg-white p-5 ${wide ? "col-span-2 lg:col-span-1" : ""}`}>
      <p className="text-sm text-[#666]">{label}</p>
      <p className="mt-2 text-2xl font-bold tracking-tight text-ink md:text-3xl">
        {value}
        {unit && <span className="ml-1 text-base font-medium text-[#666]">{unit}</span>}
      </p>
      {sub && <p className="mt-1.5 text-xs text-[#666]">{sub}</p>}
    </div>
  );
}

export default function OverviewTab({ d }: { d: TrafficDataset }) {
  const [sel, setSel] = useState<number[]>(() => d.routes.map((_, i) => i));
  const [interval, setInterval] = useState<5 | 15 | 60>(15);
  const [mode, setMode] = useState<"total" | "route">("total");
  const selected = sel.filter((i) => i < d.routes.length);

  const s = useMemo(() => {
    const total = seriesTotal(d, selected);
    const pcu = seriesPcu(d, selected);
    const peak = peakHour(d, total);
    const perVehicle = vehicleTotals(d, selected);
    const routes = selected
      .map((i) => ({ i, r: d.routes[i], v: routeTotal(d, i) }))
      .sort((a, b) => b.v - a.v);
    const heavyByRoute = d.routes
      .map((r, i) => ({ r, share: heavyShare(d, vehicleTotals(d, [i])) }))
      .sort((a, b) => b.share - a.share);
    return { total, pcu, peak, perVehicle, routes, heavyByRoute };
  }, [d, selected]);

  const grand = sum(s.total);
  const bins = makeBins(d, interval);
  const chartSeries =
    mode === "total" || selected.length === 1
      ? [{ name: selected.length === d.routes.length ? "전체" : "선택 경로 합계", color: selected.length === 1 ? routeColor(selected[0]) : "#257de0", values: aggregateBins(s.total, bins) }]
      : selected.map((i) => ({
          name: `${d.routes[i].code} ${d.routes[i].name}`,
          color: routeColor(i),
          values: aggregateBins(d.totals[i], bins),
        }));
  const peakBin = {
    from: bins.findIndex((b) => b.to > s.peak.start),
    to: bins.findIndex((b) => b.to >= s.peak.end) + 1,
    label: `첨두 1시간 ${s.peak.label}`,
  };
  const groups = groupTotals(d, s.perVehicle);
  const top = s.routes[0];
  const hours = (d.times.length * slotMinutes(d)) / 60;

  return (
    <div className="space-y-6">
      <RouteChips d={d} selected={selected} onChange={setSel} />

      {/* 핵심 숫자 */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <Kpi label="총 교통량" value={nf.format(grand)} unit="대" sub={`${hours}시간 조사 · 시간당 평균 ${nf.format(Math.round(grand / hours))}대`} />
        <Kpi label="승용차 환산(PCU)" value={nf.format(Math.round(sum(s.pcu)))} unit="pcu" sub="대형차를 승용차 대수로 환산" />
        <Kpi wide label="첨두시간" value={s.peak.label} sub="가장 붐빈 연속 1시간" />
        <Kpi label="첨두 1시간 교통량" value={nf.format(s.peak.volume)} unit="대" sub={`PHF ${s.peak.phf.toFixed(2)} (1에 가까울수록 고르게 붐빔)`} />
        <Kpi label="중·대형차 비율" value={pct(heavyShare(d, s.perVehicle))} sub="버스 · 2.5t 이상 화물 · 트레일러" />
      </div>

      {/* 한눈에 보는 요약 */}
      <Card title="한눈에 보기">
        <ul className="grid gap-3 text-sm leading-relaxed md:grid-cols-3">
          <li className="rounded-xl bg-gray-50 p-4">
            <b className="text-ink">가장 붐빈 시간</b>
            <br />
            {s.peak.label}에 {nf.format(s.peak.volume)}대가 지나갔습니다. 하루 교통량의 {pct(s.peak.volume / Math.max(1, grand))}입니다.
          </li>
          {top && (
            <li className="rounded-xl bg-gray-50 p-4">
              <b className="text-ink">교통량이 가장 많은 경로</b>
              <br />
              {top.r.code} {top.r.name}: {nf.format(top.v)}대 ({pct(top.v / Math.max(1, grand))})
            </li>
          )}
          <li className="rounded-xl bg-gray-50 p-4">
            <b className="text-ink">중·대형차가 많은 경로</b>
            <br />
            {s.heavyByRoute[0].r.code} {s.heavyByRoute[0].r.name}: 중·대형차 비율 {pct(s.heavyByRoute[0].share)}
          </li>
        </ul>
      </Card>

      <Card
        title="시간대별 교통량"
        subtitle={`${interval === 60 ? "1시간" : `${interval}분`} 단위 합계 · 초록 음영은 첨두 1시간`}
        action={
          <div className="flex flex-wrap gap-2">
            {selected.length > 1 && (
              <Segmented
                label="표시 방식"
                value={mode}
                onChange={setMode}
                options={[
                  { value: "total", label: "합계" },
                  { value: "route", label: "경로별" },
                ]}
              />
            )}
            <Segmented
              label="집계 단위"
              value={interval}
              onChange={setInterval}
              options={[
                { value: 5, label: "5분" },
                { value: 15, label: "15분" },
                { value: 60, label: "1시간" },
              ]}
            />
          </div>
        }
      >
        {chartSeries.length > 1 && (
          <div className="mb-3">
            <Legend items={chartSeries} />
          </div>
        )}
        <TimeChart
          labels={bins.map((b) => b.short)}
          tipLabels={bins.map((b) => b.label)}
          series={chartSeries}
          highlight={peakBin}
          tickEvery={interval === 60 ? 2 : Math.round(60 / interval)}
          height={300}
        />
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="경로별 교통량" subtitle="조사 시간 전체 합계">
          <BarList
            items={s.routes.map(({ i, r, v }) => ({
              label: `${r.code} ${r.name}`,
              value: v,
              color: routeColor(i),
              note: pct(v / Math.max(1, grand)),
            }))}
            format={(v) => `${nf.format(v)}대`}
          />
        </Card>
        <Card title="차종 구성" subtitle="12종 차종을 4개 대분류로 묶은 비율">
          <div className="flex h-8 w-full gap-[2px] overflow-hidden rounded">
            {groups.map((g) => (
              <div
                key={g.group}
                title={`${g.group} ${nf.format(g.value)}대`}
                style={{ width: `${(g.value / Math.max(1, grand)) * 100}%`, background: GROUP_COLORS[g.group] ?? "#999" }}
              />
            ))}
          </div>
          <ul className="mt-5 divide-y divide-gray-100">
            {groups.map((g) => (
              <li key={g.group} className="flex items-center justify-between py-2.5 text-sm">
                <span className="flex items-center gap-2 text-ink">
                  <span className="inline-block h-3 w-3 rounded-sm" style={{ background: GROUP_COLORS[g.group] ?? "#999" }} />
                  {g.group}
                </span>
                <span className="tabular-nums">
                  <b>{nf.format(g.value)}대</b>
                  <span className="ml-2 inline-block w-14 text-right text-[#666]">{pct(g.value / Math.max(1, grand))}</span>
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
