"use client";

// 대시보드 차트 모음 (외부 차트 라이브러리 없이 SVG/HTML로 그립니다).
import { useEffect, useRef, useState, type ReactNode } from "react";
import { INK, seqColor } from "./colors";
import { nf } from "@/lib/traffic/analyze";

export function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.floor(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

/** 마우스를 따라다니는 툴팁 */
function Tip({ x, y, width, children }: { x: number; y: number; width: number; children: ReactNode }) {
  const left = Math.min(Math.max(x + 14, 0), Math.max(0, width - 200));
  return (
    <div
      className="pointer-events-none absolute z-10 min-w-[150px] rounded-lg border border-black/10 bg-white px-3 py-2 text-xs shadow-lg"
      style={{ left: x + 14 > width - 200 ? x - 214 : left, top: Math.max(0, y - 10) }}
    >
      {children}
    </div>
  );
}

export function Legend({ items }: { items: { name: string; color: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#666]">
      {items.map((it) => (
        <li key={it.name} className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: it.color }} />
          {it.name}
        </li>
      ))}
    </ul>
  );
}

export type Series = { name: string; color: string; values: number[] };

/** 시간대별 선 그래프 (가는 선 + 십자선 툴팁) */
export function TimeChart({
  labels,
  tipLabels,
  series,
  highlight,
  height = 280,
  unit = "대",
  tickEvery = 12,
}: {
  labels: string[];
  tipLabels?: string[];
  series: Series[];
  highlight?: { from: number; to: number; label: string };
  height?: number;
  unit?: string;
  tickEvery?: number;
}) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<{ i: number; x: number; y: number } | null>(null);
  const m = { t: 16, r: 16, b: 28, l: 52 };
  const w = Math.max(0, width - m.l - m.r);
  const h = height - m.t - m.b;
  const n = labels.length;
  const max = Math.max(1, ...series.flatMap((s) => s.values));
  const step = niceStep(max / 4);
  const top = Math.ceil(max / step) * step;
  const x = (i: number) => (n <= 1 ? w / 2 : (i / (n - 1)) * w);
  const y = (v: number) => h - (v / top) * h;
  const ticks: number[] = [];
  for (let v = 0; v <= top + 1e-9; v += step) ticks.push(v);
  const single = series.length === 1;

  return (
    <div ref={ref} className="relative w-full" style={{ height }}>
      {width > 0 && (
        <svg width={width} height={height} role="img" aria-label="시간대별 교통량 그래프">
          <g transform={`translate(${m.l},${m.t})`}>
            {highlight && (
              <g>
                <rect
                  x={x(highlight.from)}
                  width={Math.max(2, x(highlight.to - 1) - x(highlight.from))}
                  y={0}
                  height={h}
                  fill="#038066"
                  opacity={0.08}
                />
                <text x={x(highlight.from) + 6} y={12} fontSize={11} fill="#02654f" fontWeight={700}>
                  {highlight.label}
                </text>
              </g>
            )}
            {ticks.map((v) => (
              <g key={v}>
                <line x1={0} x2={w} y1={y(v)} y2={y(v)} stroke={v === 0 ? INK.axis : INK.grid} />
                <text x={-8} y={y(v)} dy="0.32em" textAnchor="end" fontSize={11} fill={INK.secondary} className="tabular-nums">
                  {nf.format(v)}
                </text>
              </g>
            ))}
            {labels.map((l, i) =>
              i % tickEvery === 0 ? (
                <text key={i} x={x(i)} y={h + 18} textAnchor="middle" fontSize={11} fill={INK.secondary}>
                  {l}
                </text>
              ) : null,
            )}
            {series.map((s) => (
              <g key={s.name}>
                {single && (
                  <path
                    d={`M0,${h} ${s.values.map((v, i) => `L${x(i)},${y(v)}`).join(" ")} L${x(n - 1)},${h} Z`}
                    fill={s.color}
                    opacity={0.1}
                  />
                )}
                <path
                  d={s.values.map((v, i) => `${i ? "L" : "M"}${x(i)},${y(v)}`).join(" ")}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={2}
                  strokeLinejoin="round"
                />
              </g>
            ))}
            {hover && (
              <g>
                <line x1={x(hover.i)} x2={x(hover.i)} y1={0} y2={h} stroke={INK.secondary} strokeDasharray="3 3" />
                {series.map((s) => (
                  <circle key={s.name} cx={x(hover.i)} cy={y(s.values[hover.i])} r={4} fill={s.color} stroke="#fff" strokeWidth={2} />
                ))}
              </g>
            )}
            <rect
              width={w}
              height={h}
              fill="transparent"
              onMouseMove={(e) => {
                const rect = (e.target as SVGRectElement).getBoundingClientRect();
                const px = e.clientX - rect.left;
                const i = Math.round((px / Math.max(1, w)) * (n - 1));
                setHover({ i: Math.max(0, Math.min(n - 1, i)), x: px + m.l, y: e.clientY - rect.top });
              }}
              onMouseLeave={() => setHover(null)}
            />
          </g>
        </svg>
      )}
      {hover && (
        <Tip x={hover.x} y={hover.y} width={width}>
          <div className="mb-1 font-bold text-[#191919]">{(tipLabels ?? labels)[hover.i]}</div>
          {series
            .map((s) => ({ s, v: s.values[hover.i] }))
            .sort((a, b) => b.v - a.v)
            .map(({ s, v }) => (
              <div key={s.name} className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-1.5 text-[#666]">
                  <span className="inline-block h-2 w-2 rounded-full" style={{ background: s.color }} />
                  {s.name}
                </span>
                <span className="font-medium tabular-nums text-[#191919]">
                  {nf.format(Math.round(v))}
                  {unit}
                </span>
              </div>
            ))}
        </Tip>
      )}
    </div>
  );
}

function niceStep(raw: number): number {
  const p = Math.pow(10, Math.floor(Math.log10(Math.max(raw, 1))));
  const f = raw / p;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p;
}

/** 가로 막대 목록 (순위) */
export function BarList({
  items,
  format = (v) => nf.format(v),
  max,
}: {
  items: { label: string; value: number; color: string; note?: string }[];
  format?: (v: number) => string;
  max?: number;
}) {
  const top = max ?? Math.max(1, ...items.map((i) => i.value));
  return (
    <ul className="space-y-2.5">
      {items.map((it) => (
        <li key={it.label} className="group" title={`${it.label}: ${format(it.value)}${it.note ? ` (${it.note})` : ""}`}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="truncate text-[#191919]">{it.label}</span>
            <span className="shrink-0 tabular-nums text-[#191919]">
              <b className="font-bold">{format(it.value)}</b>
              {it.note && <span className="ml-1.5 text-xs text-[#666]">{it.note}</span>}
            </span>
          </div>
          <div className="mt-1 h-2.5 w-full rounded-r bg-gray-100">
            <div
              className="h-full rounded-r transition-[width] duration-300 group-hover:opacity-80"
              style={{ width: `${(it.value / top) * 100}%`, background: it.color }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** 100% 누적 막대 (경로별 차종 구성) */
export function StackedBars({
  rows,
}: {
  rows: { label: string; parts: { name: string; value: number; color: string }[] }[];
}) {
  const [tip, setTip] = useState<{ x: number; y: number; row: number; part: number } | null>(null);
  const [ref, width] = useWidth<HTMLDivElement>();
  return (
    <div ref={ref} className="relative space-y-3" onMouseLeave={() => setTip(null)}>
      {rows.map((r, ri) => {
        const total = r.parts.reduce((a, p) => a + p.value, 0) || 1;
        return (
          <div key={r.label} className="grid grid-cols-[7.5rem_1fr] items-center gap-3 text-sm">
            <span className="truncate text-[#191919]">{r.label}</span>
            <div className="flex h-6 w-full gap-[2px] overflow-hidden rounded">
              {r.parts.map((p, pi) =>
                p.value > 0 ? (
                  <div
                    key={p.name}
                    className="flex h-full items-center justify-center text-[11px] font-medium text-white hover:opacity-85"
                    style={{
                      width: `${(p.value / total) * 100}%`,
                      background: p.color,
                      color: p.color === "#f2a600" ? "#0b0b0b" : "#fff",
                    }}
                    onMouseMove={(e) => {
                      const box = ref.current!.getBoundingClientRect();
                      setTip({ x: e.clientX - box.left, y: e.clientY - box.top, row: ri, part: pi });
                    }}
                  >
                    {p.value / total >= 0.08 ? `${Math.round((p.value / total) * 100)}%` : ""}
                  </div>
                ) : null,
              )}
            </div>
          </div>
        );
      })}
      {tip && (
        <Tip x={tip.x} y={tip.y} width={width}>
          {(() => {
            const r = rows[tip.row];
            const p = r.parts[tip.part];
            const total = r.parts.reduce((a, q) => a + q.value, 0) || 1;
            return (
              <>
                <div className="font-bold text-[#191919]">{r.label}</div>
                <div className="mt-1 flex justify-between gap-3">
                  <span className="text-[#666]">{p.name}</span>
                  <span className="tabular-nums">
                    {nf.format(p.value)}대 · {((p.value / total) * 100).toFixed(1)}%
                  </span>
                </div>
              </>
            );
          })()}
        </Tip>
      )}
    </div>
  );
}

/** 히트맵 (행: 경로, 열: 시간대) */
export function Heatmap({
  rows,
  cols,
  values,
  showValues,
}: {
  rows: string[];
  cols: string[];
  values: number[][];
  showValues: boolean;
}) {
  const max = Math.max(1, ...values.flat());
  const [tip, setTip] = useState<{ x: number; y: number; r: number; c: number } | null>(null);
  const [ref, width] = useWidth<HTMLDivElement>();
  return (
    <div ref={ref} className="relative overflow-x-auto" onMouseLeave={() => setTip(null)}>
      <div
        className="grid gap-[2px] text-[11px]"
        style={{ gridTemplateColumns: `8rem repeat(${cols.length}, minmax(${showValues ? 44 : 14}px, 1fr))` }}
      >
        <div />
        {cols.map((c, i) => (
          <div key={c + i} className="pb-1 text-center text-[#666]">
            {showValues || i % 4 === 0 ? c : ""}
          </div>
        ))}
        {rows.map((r, ri) => (
          <div key={r} className="contents">
            <div className="flex items-center pr-2 text-xs text-[#191919]">{r}</div>
            {values[ri].map((v, ci) => {
              const t = v / max;
              return (
                <div
                  key={ci}
                  className="flex h-9 items-center justify-center rounded-sm tabular-nums outline-offset-[-2px] hover:outline-2 hover:outline-[#191919]"
                  style={{ background: seqColor(t), color: t > 0.55 ? "#fff" : "#191919" }}
                  onMouseMove={(e) => {
                    const box = ref.current!.getBoundingClientRect();
                    setTip({ x: e.clientX - box.left, y: e.clientY - box.top, r: ri, c: ci });
                  }}
                >
                  {showValues ? nf.format(v) : ""}
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-2 text-xs text-[#666]">
        <span>적음</span>
        <div className="flex h-2.5 w-40 overflow-hidden rounded-sm">
          {Array.from({ length: 13 }, (_, i) => (
            <div key={i} className="flex-1" style={{ background: seqColor(i / 12) }} />
          ))}
        </div>
        <span>많음 (최대 {nf.format(max)}대)</span>
      </div>
      {tip && (
        <Tip x={tip.x} y={tip.y} width={width}>
          <div className="font-bold text-[#191919]">{rows[tip.r]}</div>
          <div className="mt-1 flex justify-between gap-3">
            <span className="text-[#666]">{cols[tip.c]}</span>
            <span className="tabular-nums">{nf.format(values[tip.r][tip.c])}대</span>
          </div>
        </Tip>
      )}
    </div>
  );
}
