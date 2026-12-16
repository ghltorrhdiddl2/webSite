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
  sum,
  vehicleTotals,
} from "@/lib/traffic/analyze";
import { BarList, Heatmap, Legend, StackedBars } from "./charts";
import { GROUP_COLORS, routeColor } from "./colors";
import { Card, Segmented } from "./ui";

export default function RoutesTab({ d }: { d: TrafficDataset }) {
  const [heatUnit, setHeatUnit] = useState<60 | 15>(60);
  const [vehRoute, setVehRoute] = useState<number>(-1);

  const stats = useMemo(
    () =>
      d.routes.map((r, i) => {
        const per = vehicleTotals(d, [i]);
        const peak = peakHour(d, d.totals[i]);
        return {
          r,
          i,
          total: routeTotal(d, i),
          pcu: sum(d.pcu[i]),
          per,
          heavy: heavyShare(d, per),
          peak,
        };
      }),
    [d],
  );
  const grand = sum(stats.map((s) => s.total));
  const ranked = [...stats].sort((a, b) => b.total - a.total);

  const bins = makeBins(d, heatUnit);
  const heat = d.routes.map((_, i) => aggregateBins(d.totals[i], bins));

  const vehSource = vehRoute < 0 ? vehicleTotals(d, d.routes.map((_, i) => i)) : stats[vehRoute].per;
  const vehTotal = sum(vehSource);
  const groupsPresent = groupTotals(d, vehSource).map((g) => g.group);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="경로별 교통량 순위" subtitle="조사 시간 전체 · 괄호는 전체 대비 비율">
          <BarList
            items={ranked.map((s) => ({
              label: `${s.r.code} ${s.r.name}`,
              value: s.total,
              color: routeColor(s.i),
              note: pct(s.total / Math.max(1, grand)),
            }))}
            format={(v) => `${nf.format(v)}대`}
          />
        </Card>
        <Card title="경로별 차종 구성" subtitle="각 경로의 교통량을 100%로 본 차종 대분류 비율">
          <div className="mb-4">
            <Legend items={groupsPresent.map((g) => ({ name: g, color: GROUP_COLORS[g] ?? "#999" }))} />
          </div>
          <StackedBars
            rows={stats.map((s) => ({
              label: `${s.r.code} ${s.r.name}`,
              parts: groupTotals(d, s.per).map((g) => ({
                name: g.group,
                value: g.value,
                color: GROUP_COLORS[g.group] ?? "#999",
              })),
            }))}
          />
        </Card>
      </div>

      <Card
        title="시간대 × 경로 교통량"
        subtitle="색이 진할수록 교통량이 많습니다. 칸에 마우스를 올리면 값이 보입니다."
        action={
          <Segmented
            label="히트맵 단위"
            value={heatUnit}
            onChange={setHeatUnit}
            options={[
              { value: 60, label: "1시간" },
              { value: 15, label: "15분" },
            ]}
          />
        }
      >
        <Heatmap
          rows={d.routes.map((r) => `${r.code} ${r.name}`)}
          cols={bins.map((b) => (heatUnit === 60 ? `${b.short.slice(0, 2)}시` : b.short))}
          values={heat}
          showValues={heatUnit === 60}
        />
      </Card>

      <Card
        title="12종 차종별 교통량"
        subtitle={vehRoute < 0 ? "전체 경로 합계" : `${d.routes[vehRoute].code} ${d.routes[vehRoute].name}`}
        action={
          <select
            value={vehRoute}
            onChange={(e) => setVehRoute(Number(e.target.value))}
            className="h-9 rounded-lg border border-gray-300 bg-white px-2 text-sm"
            aria-label="차종 그래프 경로 선택"
          >
            <option value={-1}>전체 경로</option>
            {d.routes.map((r, i) => (
              <option key={r.no} value={i}>
                {r.code} {r.name}
              </option>
            ))}
          </select>
        }
      >
        <div className="grid gap-x-10 md:grid-cols-2">
          {[0, 1].map((col) => {
            const half = Math.ceil(d.vehicles.length / 2);
            const items = d.vehicles.slice(col * half, (col + 1) * half).map((v, k) => {
              const idx = col * half + k;
              return {
                label: v.label,
                value: vehSource[idx],
                color: GROUP_COLORS[v.group] ?? "#999",
                note: pct(vehSource[idx] / Math.max(1, vehTotal)),
              };
            });
            return (
              <div key={col}>
                <BarList items={items} max={Math.max(1, ...vehSource)} format={(v) => `${nf.format(v)}대`} />
              </div>
            );
          })}
        </div>
        <p className="mt-4 text-xs text-[#666]">막대 길이는 같은 기준(가장 많은 차종)으로 맞췄습니다. 색은 차종 대분류입니다.</p>
      </Card>

      <Card title="경로별 요약표">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-left text-xs text-[#666]">
                <th className="py-2 font-medium">경로</th>
                <th className="py-2 font-medium">카메라</th>
                <th className="py-2 font-medium">진입 → 진출</th>
                <th className="py-2 text-right font-medium">교통량(대)</th>
                <th className="py-2 text-right font-medium">PCU</th>
                <th className="py-2 text-right font-medium">첨두시간</th>
                <th className="py-2 text-right font-medium">첨두 교통량</th>
                <th className="py-2 text-right font-medium">PHF</th>
                <th className="py-2 text-right font-medium">중·대형차</th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {stats.map((s) => (
                <tr key={s.r.no} className="border-b border-gray-100">
                  <td className="py-2.5 text-ink">
                    <span className="mr-1.5 inline-block h-2 w-2 rounded-full" style={{ background: routeColor(s.i) }} />
                    {s.r.code} {s.r.name}
                  </td>
                  <td className="py-2.5">{s.r.camera}</td>
                  <td className="py-2.5 text-[#666]">
                    {s.r.from} → {s.r.to}
                  </td>
                  <td className="py-2.5 text-right font-bold">{nf.format(s.total)}</td>
                  <td className="py-2.5 text-right">{nf.format(Math.round(s.pcu))}</td>
                  <td className="py-2.5 text-right">{s.peak.label}</td>
                  <td className="py-2.5 text-right">{nf.format(s.peak.volume)}</td>
                  <td className="py-2.5 text-right">{s.peak.phf.toFixed(2)}</td>
                  <td className="py-2.5 text-right">{pct(s.heavy)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-[#666]">
          첨두시간은 5분씩 옮겨 가며 찾은 가장 붐빈 연속 1시간입니다. PHF = 첨두 1시간 교통량 ÷ (12 × 그 안의 최대 5분 교통량), 결과표와 같은 정의입니다.
        </p>
      </Card>
    </div>
  );
}
