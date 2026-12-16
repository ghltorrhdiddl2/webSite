import Link from "next/link";
import SectionTitle from "@/components/SectionTitle";
import { news } from "@/lib/news";

const coreTech = [
  {
    tag: "분석",
    title: "차종분류 모델 개발",
    desc: "국토교통부 12종 분류와 광주광역시 10종 분류를 모두 만족하는 AI 모델",
  },
  {
    tag: "조사",
    title: "공공데이터 구축",
    desc: "지자체·국가기관과 함께하는 대규모 교통 데이터 구축",
  },
  {
    tag: "조사",
    title: "현장검증",
    desc: "교통공학 전문가의 현장 검증으로 데이터 품질 확보",
  },
  {
    tag: "조사",
    title: "교통량조사",
    desc: "영상 기반 자동 교통량 조사로 시간과 비용 절감",
  },
  {
    tag: "예측",
    title: "객체 인식 20종",
    desc: "차종 12종, 보행자, 이륜차, PM 등 총 20종 인식",
  },
  {
    tag: "예측",
    title: "교통흐름 분석",
    desc: "평균속도, 점유율, 대기행렬, 궤적 분석",
  },
];

const values = [
  { title: "정확성", desc: "정밀한 데이터 수집과 분석으로 최적의 의사결정을 지원합니다." },
  { title: "협력", desc: "정부·지자체·산업 파트너와 공동 프로젝트를 수행합니다." },
  { title: "신뢰", desc: "전문가 검증을 통해 데이터 품질을 보장합니다." },
  { title: "민첩성", desc: "실시간 분석으로 도로 상황 변화에 즉각 대응합니다." },
];

export default function Home() {
  return (
    <>
      {/* 메인 배너 */}
      <section className="relative overflow-hidden bg-ink text-white">
        <div
          className="absolute inset-0 opacity-30"
          style={{
            background:
              "radial-gradient(circle at 80% 20%, var(--color-brand) 0, transparent 45%), radial-gradient(circle at 10% 90%, var(--color-brand) 0, transparent 35%)",
          }}
        />
        <div className="relative mx-auto max-w-6xl px-5 py-24 md:py-32">
          <p className="text-sm font-bold tracking-widest text-emerald-300">
            AI TRAFFIC DATA PLATFORM
          </p>
          <h1 className="mt-4 text-4xl font-bold leading-tight md:text-5xl">
            AI로 읽는 도로,
            <br />
            더 정확한 교통 데이터
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-gray-300">
            (주)아이큐온은 AI 차종분류 모델 기반의 교통량 조사 통합 플랫폼
            <strong className="text-white"> AIQ T</strong>로 정확한 교통흐름 정보를 제공합니다.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              href="/solution"
              className="rounded-full bg-brand px-6 py-3 font-medium text-white hover:bg-brand-dark"
            >
              솔루션 보기
            </Link>
            <Link
              href="/contact"
              className="rounded-full border border-white/40 px-6 py-3 font-medium hover:bg-white/10"
            >
              문의하기
            </Link>
          </div>
        </div>
      </section>

      {/* 주요 솔루션 */}
      <section className="mx-auto max-w-6xl px-5 py-20">
        <SectionTitle eyebrow="MAIN SOLUTION" title="주요 솔루션 AIQ T" />
        <div className="grid items-center gap-10 md:grid-cols-2">
          <p className="text-lg leading-relaxed">
            (주)아이큐온은 국토교통부 도로교통량조사 차종분류가이드에 의거한{" "}
            <strong className="text-ink">12종 분류</strong>와 광주광역시 교통량조사 차종분류{" "}
            <strong className="text-ink">10종</strong>을 모두 만족하는 AI 차종분류 모델, 교통량
            조사 통합 플랫폼 AIQ T를 개발하였습니다.
          </p>
          <div className="grid grid-cols-3 gap-4 text-center">
            {[
              ["12종", "국토부 차종분류"],
              ["10종", "광주시 차종분류"],
              ["20종", "인식 객체"],
            ].map(([num, label]) => (
              <div key={label} className="rounded-2xl bg-brand-light px-3 py-6">
                <p className="text-3xl font-bold text-brand">{num}</p>
                <p className="mt-2 text-sm">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 핵심 기술 */}
      <section className="bg-gray-50">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <SectionTitle
            eyebrow="CORE TECHNOLOGY"
            title="핵심 기술"
            description="조사부터 분석, 예측까지 교통 데이터의 전 과정을 다룹니다."
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {coreTech.map((item) => (
              <div key={item.title} className="rounded-2xl bg-white p-6 shadow-sm">
                <span className="rounded-full bg-brand-light px-3 py-1 text-xs font-bold text-brand">
                  {item.tag}
                </span>
                <h3 className="mt-4 text-lg font-bold text-ink">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 핵심 가치 */}
      <section className="mx-auto max-w-6xl px-5 py-20">
        <SectionTitle eyebrow="OUR VALUES" title="아이큐온이 일하는 방식" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((v) => (
            <div key={v.title} className="border-t-2 border-brand pt-5">
              <h3 className="text-xl font-bold text-ink">{v.title}</h3>
              <p className="mt-2 text-sm leading-relaxed">{v.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 최근 소식 */}
      <section className="bg-gray-50">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <div className="flex items-end justify-between">
            <SectionTitle eyebrow="NEWS" title="새로운 소식" />
            <Link href="/news" className="mb-10 text-sm font-medium text-brand hover:underline">
              더보기 →
            </Link>
          </div>
          <ul className="divide-y divide-gray-200 border-y border-gray-200 bg-white">
            {news.slice(0, 3).map((n) => (
              <li key={n.title} className="flex flex-col gap-1 px-5 py-4 md:flex-row md:gap-6">
                <span className="text-sm text-gray-500">{n.date}</span>
                <span className="font-medium text-ink">{n.title}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 문의 유도 */}
      <section className="bg-brand text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 py-14 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-bold">교통 데이터, 함께 고민하겠습니다</h2>
            <p className="mt-2 text-white/80">교통량 조사, AI 분석 도입 등 무엇이든 문의해 주세요.</p>
          </div>
          <Link
            href="/contact"
            className="rounded-full bg-white px-6 py-3 font-bold text-brand hover:bg-brand-light"
          >
            문의하기
          </Link>
        </div>
      </section>
    </>
  );
}
