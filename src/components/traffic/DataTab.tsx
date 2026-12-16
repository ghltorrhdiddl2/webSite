"use client";

import { useMemo, useState } from "react";
import type { TrafficDataset } from "@/lib/traffic/parse";
import { makeBins, nf, sum } from "@/lib/traffic/analyze";
import { routeColor } from "./colors";
import { Card, Segmented } from "./ui";

type Row = { route: string; routeIdx: number; time: string; counts: number[]; total: number; pcu: number };

export default function DataTab({ d }: { d: TrafficDataset }) {
  const [route, setRoute] = useState(-1); // -1 전체(경로별), -2 전체 합계
  const [unit, setUnit] = useState<5 | 15 | 60>(60);
  const allBins = makeBins(d, 5);
  const [from, setFrom] = useState(0);
  const [to, setTo] = useState(allBins.length - 1);
  const [busy, setBusy] = useState(false);

  const rows = useMemo<Row[]>(() => {
    const bins = makeBins(d, unit).filter((b) => b.from >= from && b.to - 1 <= to);
    const make = (idx: number[], name: string, routeIdx: number) =>
      bins.map((b) => {
        const counts = d.vehicles.map((_, v) => {
          let s = 0;
          for (const r of idx) for (let t = b.from; t < b.to; t++) s += d.counts[r][t][v];
          return s;
        });
        let pcu = 0;
        for (const r of idx) for (let t = b.from; t < b.to; t++) pcu += d.pcu[r][t];
        return { route: name, routeIdx, time: b.label, counts, total: sum(counts), pcu };
      });
    if (route === -2) return make(d.routes.map((_, i) => i), "전체 합계", -1);
    if (route >= 0) return make([route], `${d.routes[route].code} ${d.routes[route].name}`, route);
    return d.routes.flatMap((r, i) => make([i], `${r.code} ${r.name}`, i));
  }, [d, route, unit, from, to]);

  const header = ["경로", "시간대", ...d.vehicles.map((v) => v.label), "합계", "PCU"];
  const table = rows.map((r) => [r.route, r.time, ...r.counts, r.total, Math.round(r.pcu * 10) / 10]);
  const totals = d.vehicles.map((_, v) => sum(rows.map((r) => r.counts[v])));
  const fileBase = `${d.meta.intersection}_${d.meta.surveyDate}_${unit}분`.replace(/\s+/g, "");

  function save(blob: Blob, name: string) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  function downloadCsv() {
    const esc = (v: string | number) => (typeof v === "string" && /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : String(v));
    const csv = [header, ...table].map((r) => r.map(esc).join(",")).join("\r\n");
    save(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }), `${fileBase}.csv`);
  }

  async function downloadXlsx() {
    setBusy(true);
    try {
      const { default: writeXlsxFile } = await import("write-excel-file/universal");
      const data = [
        header.map((h) => ({ value: h, fontWeight: "bold" as const })),
        ...table.map((r) => r.map((v) => ({ value: v }))),
      ];
      const blob = await writeXlsxFile(data, {
        columns: header.map((_, i) => ({ width: i === 0 ? 18 : i === 1 ? 14 : 10 })),
      }).toBlob();
      save(blob, `${fileBase}.xlsx`);
    } finally {
      setBusy(false);
    }
  }

  const sel = "h-9 rounded-lg border border-gray-300 bg-white px-2 text-sm";

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-wrap items-end gap-4">
          <label className="text-xs text-[#666]">
            경로
            <select value={route} onChange={(e) => setRoute(Number(e.target.value))} className={`mt-1 block ${sel}`}>
              <option value={-1}>모든 경로 (경로별)</option>
              <option value={-2}>전체 합계</option>
              {d.routes.map((r, i) => (
                <option key={r.no} value={i}>
                  {r.code} {r.name}
                </option>
              ))}
            </select>
          </label>
          <div className="text-xs text-[#666]">
            집계 단위
            <div className="mt-1">
              <Segmented
                label="집계 단위"
                value={unit}
                onChange={setUnit}
                options={[
                  { value: 5, label: "5분" },
                  { value: 15, label: "15분" },
                  { value: 60, label: "1시간" },
                ]}
              />
            </div>
          </div>
          <label className="text-xs text-[#666]">
            시작
            <select value={from} onChange={(e) => setFrom(Math.min(Number(e.target.value), to))} className={`mt-1 block ${sel}`}>
              {allBins.map((b, i) => (
                <option key={i} value={i}>
                  {b.short}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs text-[#666]">
            끝
            <select value={to} onChange={(e) => setTo(Math.max(Number(e.target.value), from))} className={`mt-1 block ${sel}`}>
              {allBins.map((b, i) => (
                <option key={i} value={i}>
                  {b.label.slice(6)}
                </option>
              ))}
            </select>
          </label>
          <div className="ml-auto flex gap-2">
            <button type="button" onClick={downloadCsv} className="h-9 rounded-lg border border-gray-300 px-3 text-sm font-medium hover:border-ink">
              CSV 내려받기
            </button>
            <button
              type="button"
              onClick={downloadXlsx}
              disabled={busy}
              className="h-9 rounded-lg bg-brand px-3 text-sm font-bold text-white hover:bg-brand-dark disabled:opacity-60"
            >
              {busy ? "만드는 중…" : "엑셀 내려받기"}
            </button>
          </div>
        </div>
      </Card>

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
        <div className="max-h-[640px] overflow-auto">
          <table className="w-full min-w-[1100px] text-right text-xs tabular-nums">
            <thead className="sticky top-0 z-10 bg-gray-50 text-[#666]">
              <tr>
                {header.map((h, i) => (
                  <th key={h} className={`border-b border-gray-200 px-2 py-2.5 font-medium ${i < 2 ? "text-left" : ""}`}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, k) => (
                <tr key={k} className="border-b border-gray-100 hover:bg-brand-light/50">
                  <td className="whitespace-nowrap px-2 py-1.5 text-left text-ink">
                    {r.routeIdx >= 0 && (
                      <span className="mr-1.5 inline-block h-2 w-2 rounded-full" style={{ background: routeColor(r.routeIdx) }} />
                    )}
                    {r.route}
                  </td>
                  <td className="whitespace-nowrap px-2 py-1.5 text-left">{r.time}</td>
                  {r.counts.map((c, i) => (
                    <td key={i} className={`px-2 py-1.5 ${c === 0 ? "text-gray-300" : ""}`}>
                      {nf.format(c)}
                    </td>
                  ))}
                  <td className="px-2 py-1.5 font-bold text-ink">{nf.format(r.total)}</td>
                  <td className="px-2 py-1.5">{nf.format(Math.round(r.pcu * 10) / 10)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="sticky bottom-0 bg-gray-50 font-bold text-ink">
              <tr>
                <td className="px-2 py-2.5 text-left" colSpan={2}>
                  합계 ({nf.format(rows.length)}행)
                </td>
                {totals.map((c, i) => (
                  <td key={i} className="px-2 py-2.5">
                    {nf.format(c)}
                  </td>
                ))}
                <td className="px-2 py-2.5">{nf.format(sum(totals))}</td>
                <td className="px-2 py-2.5">{nf.format(Math.round(sum(rows.map((r) => r.pcu)) * 10) / 10)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
      <p className="text-xs text-[#666]">
        원본: {d.meta.intersection} 결과표 ({d.meta.period}). 0은 옅은 회색으로 표시합니다.
      </p>
    </div>
  );
}
