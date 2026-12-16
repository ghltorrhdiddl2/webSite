import type { Metadata } from "next";
import PageHero from "@/components/PageHero";

export const metadata: Metadata = { title: "사업분야" };

const areas = [
  {
    no: "01",
    title: "AI 교통량 조사",
    desc: "영상 기반 AI가 차종 12종, 보행자, 이륜차, PM 등 20종의 객체를 자동으로 분류·집계합니다. 사람이 직접 세던 교통량 조사를 빠르고 정확하게 바꿉니다.",
    points: ["국토교통부 12종 차종분류 준수", "광주광역시 10종 차종분류 준수", "교차로·단일로 등 다양한 도로 형태 지원"],
  },
  {
    no: "02",
    title: "교통 데이터 분석",
    desc: "수집된 데이터로 평균속도, 점유율, 대기행렬, 차량 궤적을 분석해 도로 운영과 정책 결정에 필요한 근거를 제공합니다.",
    points: ["실시간 분석 및 관제·자동 경보", "교통공학 전문가 검증", "데이터 수집부터 아카이빙까지 품질 관리"],
  },
  {
    no: "03",
    title: "공공데이터 구축",
    desc: "지자체·국가기관과의 대규모 데이터 파이프라인 설계·운영 경험을 바탕으로, AI 학습과 정책 활용이 가능한 고품질 공공데이터를 구축합니다.",
    points: ["지자체·국가기관 협력 프로젝트", "AI 학습용 데이터셋 구축", "데이터 공유 기반의 협력 생태계"],
  },
  {
    no: "04",
    title: "교통 흐름 예측",
    desc: "AI 분석과 예측까지 연결된 완전 자동화 스마트 교통을 지향합니다. 미리 보는 교통 흐름으로 선제적인 대응을 돕습니다.",
    points: ["교통 흐름 예측 모델", "스마트 모빌리티 연계", "도로 안전 및 유지관리 지원"],
  },
];

export default function BusinessPage() {
  return (
    <>
      <PageHero
        eyebrow="BUSINESS"
        title="사업분야"
        description="조사, 분석, 예측까지. 아이큐온은 교통 데이터의 전 과정을 AI로 연결합니다."
      />
      <section className="mx-auto max-w-6xl space-y-6 px-5 py-20">
        {areas.map((a) => (
          <article
            key={a.no}
            className="grid gap-6 rounded-2xl border border-gray-200 p-8 md:grid-cols-[100px_1fr_280px]"
          >
            <p className="text-4xl font-bold text-brand/30">{a.no}</p>
            <div>
              <h2 className="text-xl font-bold text-ink">{a.title}</h2>
              <p className="mt-3 leading-relaxed">{a.desc}</p>
            </div>
            <ul className="space-y-2 text-sm">
              {a.points.map((p) => (
                <li key={p} className="flex gap-2">
                  <span className="text-brand">✓</span>
                  {p}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </section>
    </>
  );
}
