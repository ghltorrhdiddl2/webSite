import type { Metadata } from "next";
import "leaflet/dist/leaflet.css";
import Dashboard from "@/components/traffic/Dashboard";

export const metadata: Metadata = {
  title: "교통량 대시보드",
  description: "교통량 조사 결과표를 개요·지도·경로/차종·데이터로 한눈에 보는 대시보드",
};

export default function TrafficPage() {
  return <Dashboard />;
}
