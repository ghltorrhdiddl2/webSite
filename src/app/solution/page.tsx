import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import SectionTitle from "@/components/SectionTitle";

export const metadata: Metadata = { title: "제품·솔루션" };

const features = [
  { title: "전문가 검증 데이터", desc: "교통공학 전문가가 검증한 데이터 품질을 확보합니다." },
  { title: "대규모 파이프라인", desc: "지자체·국가기관과의 대규모 데이터 파이프라인 설계·운영 경험을 갖추고 있습니다." },
  { title: "엄격한 품질 관리", desc: "데이터 수집부터 아카이빙까지 엄격한 품질 관리 프로세스를 운영합니다." },
  { title: "AI 자동화", desc: "수집된 데이터를 통해 AI가 더 빠른 자동화를 지원합니다." },
  { title: "실시간 관제·경보", desc: "실시간 분석을 통해 관제 및 자동 경보 기능을 제공합니다." },
  { title: "유연한 확장", desc: "유연한 시스템 확장과 다양한 교차로 형태를 지원합니다." },
];

const steps = [
  { step: "조사", desc: "영상 수집 및 AI 객체 인식" },
  { step: "분석", desc: "차종분류, 속도·점유율·대기행렬 분석" },
  { step: "예측", desc: "교통 흐름 예측과 선제적 대응" },
  { step: "공유", desc: "데이터 공유 기반 협력 생태계" },
];

export default function SolutionPage() {
  return (
    <>
      <PageHero
        eyebrow="SOLUTION"
        title="교통량 조사 통합 플랫폼 AIQ T"
        description="AI 분석과 예측까지 연결된 완전 자동화 스마트 교통. 미리 보는 교통 흐름으로 선제적 대응을 시작하세요."
      />

      <section className="mx-auto max-w-6xl px-5 py-20">
        <SectionTitle eyebrow="HOW IT WORKS" title="AIQ T는 이렇게 동작합니다" />
        <ol className="grid gap-4 md:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.step} className="rounded-2xl bg-brand p-6 text-white">
              <p className="text-sm text-white/70">STEP {i + 1}</p>
              <p className="mt-2 text-2xl font-bold">{s.step}</p>
              <p className="mt-2 text-sm text-white/90">{s.desc}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-gray-50">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <SectionTitle eyebrow="FEATURES" title="주요 특징" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div key={f.title} className="rounded-2xl bg-white p-6 shadow-sm">
                <h3 className="text-lg font-bold text-ink">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20 text-center">
        <h2 className="text-2xl font-bold text-ink">AIQ T 도입을 검토하고 계신가요?</h2>
        <p className="mt-3">데모 요청과 도입 상담은 문의하기를 이용해 주세요.</p>
        <Link
          href="/contact"
          className="mt-8 inline-block rounded-full bg-brand px-8 py-3 font-medium text-white hover:bg-brand-dark"
        >
          도입 문의하기
        </Link>
      </section>
    </>
  );
}
