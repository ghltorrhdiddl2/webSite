"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import type { TrafficDataset } from "@/lib/traffic/parse";
import { findGeo, type IntersectionGeo, type LatLng } from "@/lib/traffic/geo";
import { hourBins, nf, pct, routeTotal, sum } from "@/lib/traffic/analyze";
import { routeColor } from "./colors";
import { Card } from "./ui";

/** 진행 방향 오른쪽으로 m미터 평행 이동 (상·하행 본선이 겹치지 않게) */
function offsetRight(path: LatLng[], m: number): LatLng[] {
  const kLat = 111320;
  return path.map((p, i) => {
    const a = path[Math.max(0, i - 1)];
    const b = path[Math.min(path.length - 1, i + 1)];
    const kLng = kLat * Math.cos((p[0] * Math.PI) / 180);
    const dx = (b[1] - a[1]) * kLng;
    const dy = (b[0] - a[0]) * kLat;
    const len = Math.hypot(dx, dy) || 1;
    // 오른쪽 법선 (dy, -dx)
    return [p[0] + ((-dx / len) * m) / kLat, p[1] + ((dy / len) * m) / kLng];
  });
}

function bearing(a: LatLng, b: LatLng): number {
  const kLng = Math.cos((a[0] * Math.PI) / 180);
  return (Math.atan2((b[1] - a[1]) * kLng, b[0] - a[0]) * 180) / Math.PI;
}

function pointAlong(path: LatLng[], t: number): LatLng {
  return path[Math.min(path.length - 1, Math.max(0, Math.round((path.length - 1) * t)))];
}

const WIDTH_MIN = 2.5;
const WIDTH_MAX = 13;

export default function MapTab({ d }: { d: TrafficDataset }) {
  const geo = findGeo(d.meta.intersection);
  const bins = useMemo(() => hourBins(d), [d]);
  const [win, setWin] = useState(0); // 0 = 전체, 1.. = 시간대
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setWin((w) => (w >= bins.length ? 1 : w + 1)), 1300);
    return () => window.clearInterval(id);
  }, [playing, bins.length]);

  const range = win === 0 ? { from: 0, to: d.times.length } : bins[win - 1];
  const volumes = d.routes.map((_, i) => routeTotal(d, i, range.from, range.to));
  const total = sum(volumes);
  // 굵기 기준: 전체 보기는 전체 합계의 최댓값, 시간대 보기는 모든 시간대 중 최댓값
  const scaleMax = useMemo(() => {
    if (win === 0) return Math.max(1, ...d.routes.map((_, i) => routeTotal(d, i)));
    return Math.max(1, ...bins.flatMap((b) => d.routes.map((_, i) => routeTotal(d, i, b.from, b.to))));
  }, [d, bins, win]);
  const widthOf = (v: number) => WIDTH_MIN + (WIDTH_MAX - WIDTH_MIN) * Math.sqrt(v / scaleMax);
  const hh = (h: number) => `${String(h).padStart(2, "0")}:00`;
  const label = win === 0 ? `전체 조사 시간 (${hh(bins[0].hour)}~${hh(bins[bins.length - 1].hour + 1)})` : `${hh(bins[win - 1].hour)}~${hh(bins[win - 1].hour + 1)}`;

  if (!geo) {
    return (
      <Card title="지도">
        <p className="text-sm text-[#666]">
          &lsquo;{d.meta.intersection}&rsquo; 교차로의 지도 좌표가 아직 등록되지 않았습니다. <code>src/lib/traffic/geo.ts</code>에 위치와 경로 좌표를
          추가하면 지도에 표시됩니다.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* 시간 선택 */}
      <div className="flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-4 md:flex-row md:items-center">
        <button
          type="button"
          onClick={() => {
            if (!playing && win === 0) setWin(1);
            setPlaying(!playing);
          }}
          className="flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-brand px-4 text-sm font-bold text-white hover:bg-brand-dark"
        >
          {playing ? "■ 멈춤" : "▶ 시간대별 재생"}
        </button>
        <div className="flex-1">
          <div className="flex items-baseline justify-between text-sm">
            <span className="font-bold text-ink">{label}</span>
            <span className="text-[#666]">
              합계 <b className="tabular-nums text-ink">{nf.format(total)}대</b>
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={bins.length}
            value={win}
            onChange={(e) => {
              setPlaying(false);
              setWin(Number(e.target.value));
            }}
            className="mt-2 w-full accent-[#038066]"
            aria-label="시간대 선택"
          />
          <div className="flex justify-between text-[11px] text-[#666]">
            <span>전체</span>
            {bins.map((b, i) => (
              <span key={b.hour} className={i % 2 ? "hidden sm:inline" : ""}>
                {b.hour}시
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="overflow-hidden rounded-2xl border border-gray-200">
          <LeafletMap d={d} geo={geo} volumes={volumes} widthOf={widthOf} />
          <p className="border-t border-gray-200 bg-gray-50 px-4 py-2 text-xs text-[#666]">
            선 굵기 = 교통량, 화살표 = 진행 방향. 경로 모양과 카메라 위치는 대략적인 위치입니다. ({geo.source})
          </p>
        </div>

        <Card title="경로별 교통량" subtitle={label}>
          <ul className="space-y-3">
            {d.routes.map((r, i) => (
              <li key={r.no}>
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="flex items-center gap-2 text-ink">
                    <span className="inline-block h-1.5 w-5 rounded" style={{ background: routeColor(i), height: Math.max(3, widthOf(volumes[i]) / 2) }} />
                    {r.code} {r.name}
                  </span>
                  <span className="tabular-nums">
                    <b>{nf.format(volumes[i])}</b>
                    <span className="ml-1 text-xs text-[#666]">{pct(volumes[i] / Math.max(1, total), 0)}</span>
                  </span>
                </div>
                <p className="ml-7 text-xs text-[#666]">
                  카메라 {r.camera} · {r.from} → {r.to}
                </p>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {geo.layout && <LayoutCard d={d} geo={geo} volumes={volumes} widthOf={widthOf} />}
    </div>
  );
}

function LeafletMap({
  d,
  geo,
  volumes,
  widthOf,
}: {
  d: TrafficDataset;
  geo: IntersectionGeo;
  volumes: number[];
  widthOf: (v: number) => number;
}) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const layer = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!el.current) return;
    const m = L.map(el.current, { scrollWheelZoom: false, zoomSnap: 0.25 }).setView(geo.center, geo.zoom);
    const all = [...Object.values(geo.routes).flat(), ...Object.values(geo.cameras)];
    if (all.length) m.fitBounds(L.latLngBounds(all), { padding: [24, 24] });
    const osm = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> 기여자',
    }).addTo(m);
    const sat = L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      { maxZoom: 19, attribution: "위성사진 &copy; Esri, Maxar, Earthstar Geographics" },
    );
    L.control.layers({ 일반지도: osm, 위성사진: sat }, undefined, { position: "topright" }).addTo(m);
    L.control.scale({ imperial: false }).addTo(m);

    // 카메라
    for (const [name, pos] of Object.entries(geo.cameras)) {
      L.marker(pos, {
        icon: L.divIcon({
          className: "",
          html: `<div style="width:30px;height:30px;border-radius:999px;background:#1e3a5f;color:#fff;font:700 11px/30px sans-serif;text-align:center;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.4)">${name}</div>`,
          iconSize: [30, 30],
          iconAnchor: [15, 15],
        }),
        zIndexOffset: 1000,
      })
        .bindTooltip(
          `카메라 ${name}<br>` +
            d.routes
              .filter((r) => r.camera === name)
              .map((r) => `${r.code} ${r.name}`)
              .join("<br>"),
        )
        .addTo(m);
    }
    layer.current = L.layerGroup().addTo(m);
    map.current = m;
    return () => {
      m.remove();
      map.current = null;
    };
  }, [d, geo]);

  useEffect(() => {
    const g = layer.current;
    if (!g) return;
    g.clearLayers();
    d.routes.forEach((r, i) => {
      const raw = geo.routes[r.no];
      if (!raw) return;
      const w = widthOf(volumes[i]);
      const path = offsetRight(raw, 9);
      const color = routeColor(i);
      // 흰 테두리 + 색 선
      L.polyline(path, { color: "#fff", weight: w + 4, opacity: 0.9, lineCap: "round" }).addTo(g);
      L.polyline(path, { color, weight: w, opacity: 0.95, lineCap: "round" })
        .bindTooltip(`<b>${r.code} ${r.name}</b><br>${nf.format(volumes[i])}대`, { sticky: true })
        .addTo(g);
      // 진행 방향 화살표
      const end = path[path.length - 1];
      const prev = path[Math.max(0, path.length - 3)];
      const size = Math.round(w + 12);
      L.marker(end, {
        interactive: false,
        icon: L.divIcon({
          className: "",
          html: `<svg width="${size}" height="${size}" viewBox="0 0 20 20" style="transform:rotate(${bearing(prev, end)}deg)"><path d="M10 1 L19 18 L10 13 L1 18 Z" fill="${color}" stroke="#fff" stroke-width="1.5"/></svg>`,
          iconSize: [size, size],
          iconAnchor: [size / 2, size / 2],
        }),
      }).addTo(g);
      // 경로 이름 라벨 (선 옆에 붙임)
      const lab = geo.labels?.[r.no] ?? { t: 0.45, side: "right" as const };
      const tx = lab.side === "left" ? `calc(-100% - ${w / 2 + 6}px)` : `${w / 2 + 6}px`;
      L.marker(pointAlong(path, lab.t), {
        interactive: false,
        icon: L.divIcon({
          className: "",
          html: `<div style="position:absolute;left:0;top:0;width:max-content;transform:translate(${tx},-50%);white-space:nowrap;background:#fff;border:1.5px solid ${color};border-radius:6px;padding:1px 6px;font:600 11px/1.5 sans-serif;color:#191919;box-shadow:0 1px 3px rgba(0,0,0,.2)">${r.no}번 ${nf.format(volumes[i])}대</div>`,
          iconSize: [0, 0],
        }),
      }).addTo(g);
    });
  }, [d, geo, volumes, widthOf]);

  return <div ref={el} className="h-[560px] w-full bg-gray-100" aria-label="교차로 지도" />;
}

/** 결과표에 들어 있는 현장 배치도 위에 교통량을 겹쳐 보여줍니다. */
function LayoutCard({
  d,
  geo,
  volumes,
  widthOf,
}: {
  d: TrafficDataset;
  geo: IntersectionGeo;
  volumes: number[];
  widthOf: (v: number) => number;
}) {
  const lay = geo.layout!;
  const W = lay.width;
  const H = lay.height;
  return (
    <Card title="현장 카메라 배치도" subtitle="결과표에 수록된 배치도 위에 같은 시간대의 교통량을 겹쳐 표시">
      <div className="grid gap-6 md:grid-cols-[minmax(0,360px)_1fr]">
        <div className="relative mx-auto w-full max-w-[360px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={lay.src} alt="문흥 JC 카메라 배치 항공사진" className="block w-full rounded-lg" />
          <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full">
            <defs>
              {d.routes.map((r, i) => (
                <marker key={r.no} id={`ah-${r.no}`} viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3" markerHeight="3" orient="auto">
                  <path d="M0,0 L10,5 L0,10 z" fill={routeColor(i)} />
                </marker>
              ))}
            </defs>
            {d.routes.map((r, i) => {
              const pts = lay.routes[r.no];
              if (!pts) return null;
              return (
                <polyline
                  key={r.no}
                  points={pts.map(([x, y]) => `${x * W},${y * H}`).join(" ")}
                  fill="none"
                  stroke={routeColor(i)}
                  strokeWidth={widthOf(volumes[i]) * 0.6}
                  strokeLinecap="round"
                  markerEnd={`url(#ah-${r.no})`}
                  opacity={0.95}
                >
                  <title>{`${r.code} ${r.name}: ${nf.format(volumes[i])}대`}</title>
                </polyline>
              );
            })}
            {Object.entries(lay.cameras).map(([name, [x, y]]) => (
              <g key={name} transform={`translate(${x * W},${y * H})`}>
                <circle r={11} fill="#1e3a5f" stroke="#fff" strokeWidth={2} />
                <text textAnchor="middle" dy="0.35em" fontSize={9} fontWeight={700} fill="#fff">
                  {name}
                </text>
              </g>
            ))}
          </svg>
        </div>
        <div className="text-sm">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 text-left text-xs text-[#666]">
                <th className="py-2 font-medium">카메라</th>
                <th className="py-2 font-medium">경로</th>
                <th className="py-2 font-medium">진입 → 진출</th>
                <th className="py-2 text-right font-medium">교통량</th>
              </tr>
            </thead>
            <tbody>
              {d.routes.map((r, i) => (
                <tr key={r.no} className="border-b border-gray-100">
                  <td className="py-2.5 font-bold text-ink">{r.camera}</td>
                  <td className="py-2.5">
                    <span className="mr-1.5 inline-block h-2 w-2 rounded-full" style={{ background: routeColor(i) }} />
                    {r.code} {r.name}
                  </td>
                  <td className="py-2.5 text-[#666]">
                    {r.from} → {r.to}
                  </td>
                  <td className="py-2.5 text-right tabular-nums">{nf.format(volumes[i])}대</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-xs text-[#666]">배치도 출처: 결과표의 &lsquo;카메라 배치도&rsquo; 그림</p>
        </div>
      </div>
    </Card>
  );
}
