"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import type { TrafficDataset } from "@/lib/traffic/parse";
import OverviewTab from "./OverviewTab";
import RoutesTab from "./RoutesTab";
import DataTab from "./DataTab";

// 지도는 브라우저에서만 그립니다 (Leaflet이 window를 사용)
const MapTab = dynamic(() => import("./MapTab"), {
  ssr: false,
  loading: () => <div className="h-[560px] animate-pulse rounded-2xl bg-gray-100" />,
});

type DatasetEntry = { id: string; title: string; file?: string; data?: TrafficDataset };

const TABS = [
  { id: "overview", label: "개요" },
  { id: "map", label: "지도" },
  { id: "routes", label: "경로·차종" },
  { id: "data", label: "데이터" },
] as const;
type TabId = (typeof TABS)[number]["id"];

export default function Dashboard() {
  const [list, setList] = useState<DatasetEntry[]>([]);
  const [current, setCurrent] = useState<string>("");
  const [loaded, setLoaded] = useState<Record<string, TrafficDataset>>({});
  const [tab, setTab] = useState<TabId>("overview");
  const [status, setStatus] = useState<{ kind: "info" | "error"; text: string } | null>(null);
  const [listDone, setListDone] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  // 1) 등록된 데이터 목록 불러오기
  useEffect(() => {
    fetch("/traffic/datasets.json")
      .then((r) => r.json())
      .then((l: DatasetEntry[]) => {
        setList(l);
        if (l[0]) setCurrent(l[0].id);
        setListDone(true);
      })
      .catch(() => {
        setListDone(true);
        setStatus({ kind: "error", text: "등록된 데이터 목록을 불러오지 못했습니다. 결과표 엑셀을 직접 불러와 주세요." });
      });
  }, []);

  // 2) 선택한 데이터 불러오기 (한 번 불러온 데이터는 기억)
  useEffect(() => {
    const entry = list.find((d) => d.id === current);
    if (!entry || entry.data || !entry.file || loaded[entry.id]) return;
    let alive = true;
    fetch(entry.file)
      .then((r) => r.json())
      .then((d: TrafficDataset) => alive && setLoaded((m) => ({ ...m, [entry.id]: d })))
      .catch(() => alive && setStatus({ kind: "error", text: `${entry.title} 데이터를 불러오지 못했습니다.` }));
    return () => {
      alive = false;
    };
  }, [current, list, loaded]);

  // 3) 엑셀 결과표 직접 불러오기 (브라우저 안에서만 처리, 서버로 보내지 않음)
  const entry = list.find((d) => d.id === current);
  const data: TrafficDataset | null = entry?.data ?? (entry ? loaded[entry.id] : undefined) ?? null;
  const loading = !listDone || (!!entry && !data && status?.kind !== "error");

  async function onFile(file: File) {
    setStatus({ kind: "info", text: `${file.name} 읽는 중…` });
    try {
      const [{ readSheet }, { parseTrafficRows }] = await Promise.all([
        import("read-excel-file/browser"),
        import("@/lib/traffic/parse"),
      ]);
      const rows = await readSheet(file);
      const parsed = parseTrafficRows(rows as never);
      const id = `upload-${parsed.id}-${Date.now()}`;
      const entry: DatasetEntry = { id, title: `${parsed.title} (불러온 파일)`, data: { ...parsed, id } };
      setList((l) => [entry, ...l]);
      setCurrent(id);
      setStatus({
        kind: "info",
        text:
          `${file.name}을 불러왔습니다. 이 화면에서만 보이며 새로고침하면 사라집니다.` +
          (parsed.warnings.length ? ` 확인이 필요한 부분 ${parsed.warnings.length}건: ${parsed.warnings.slice(0, 3).join(" / ")}` : ""),
      });
    } catch (e) {
      setStatus({ kind: "error", text: `불러오지 못했습니다: ${e instanceof Error ? e.message : String(e)}` });
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-5 pb-20">
      {/* 머리말 */}
      <div className="flex flex-col gap-4 border-b border-gray-200 py-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-bold tracking-widest text-brand">TRAFFIC DASHBOARD</p>
          <h1 className="mt-2 text-2xl font-bold text-ink md:text-3xl">
            {data ? `${data.meta.intersection} 교통량 조사 결과` : "교통량 조사 결과"}
          </h1>
          {data && (
            <p className="mt-2 text-sm text-[#666]">
              {[
                data.meta.period || data.meta.surveyDate,
                `${data.meta.interval} 단위`,
                data.meta.classification && `${data.meta.classification} 차종`,
                `${data.routes.length}개 경로`,
                data.meta.terrain && `지형 ${data.meta.terrain}`,
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {list.length > 1 && (
            <select
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
              className="h-10 rounded-lg border border-gray-300 bg-white px-3 text-sm"
              aria-label="조사 데이터 선택"
            >
              {list.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.title}
                </option>
              ))}
            </select>
          )}
          <input
            ref={fileRef}
            type="file"
            accept=".xlsx"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="h-10 rounded-lg border border-brand px-4 text-sm font-bold text-brand hover:bg-brand-light"
          >
            결과표 엑셀 불러오기
          </button>
        </div>
      </div>

      {status && (
        <div
          role="status"
          className={`mt-4 flex items-start justify-between gap-3 rounded-lg px-4 py-3 text-sm ${
            status.kind === "error" ? "bg-red-50 text-red-800" : "bg-brand-light text-brand-dark"
          }`}
        >
          <span>{status.text}</span>
          <button type="button" onClick={() => setStatus(null)} aria-label="닫기" className="shrink-0 font-bold">
            ×
          </button>
        </div>
      )}

      {/* 탭 */}
      <div role="tablist" className="sticky top-16 z-40 -mx-5 mt-4 flex gap-1 overflow-x-auto border-b border-gray-200 bg-white/95 px-5 backdrop-blur">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`relative whitespace-nowrap px-4 py-3 text-[15px] font-medium transition-colors ${
              tab === t.id ? "text-brand" : "text-[#666] hover:text-ink"
            }`}
          >
            {t.label}
            {tab === t.id && <span className="absolute inset-x-2 bottom-0 h-0.5 rounded bg-brand" />}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {!data ? (
          loading ? (
            <div className="h-96 animate-pulse rounded-2xl bg-gray-100" />
          ) : (
            <p className="py-20 text-center text-[#666]">표시할 데이터가 없습니다. 결과표 엑셀을 불러와 주세요.</p>
          )
        ) : tab === "overview" ? (
          <OverviewTab d={data} />
        ) : tab === "map" ? (
          <MapTab d={data} />
        ) : tab === "routes" ? (
          <RoutesTab d={data} />
        ) : (
          <DataTab d={data} />
        )}
      </div>
    </div>
  );
}
