import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import SectionTitle from "@/components/SectionTitle";
import { company } from "@/lib/site";

export const metadata: Metadata = { title: "회사소개" };

const history = [
  { date: "2025.04.25", text: "교통영상분석 관련 특허 3건 출원" },
  { date: "2025.03.24", text: "기업부설연구소 설립" },
  { date: "2024.10.08", text: "벤처기업 승인" },
  { date: "2024.10.01", text: "TIPS 국가연구개발사업 선정" },
  { date: "2024.09.03", text: "(재)광주창조경제혁신센터 투자유치" },
  { date: "2024.08.23", text: "회사 창업" },
];

const ceoCareer = [
  "전남대학교 토목공학과 공학박사",
  "전남대학교 공업기술연구소 Post-doc",
  "국토연구원 SOC건설경제연구실 책임연구원",
  "한국도로공사 도로교통연구원 연구위원, 시뮬레이션센터 센터장",
];

const research = [
  "도로공학 (도로설계·포장공학·도로안전시설·건설관리)",
  "도시방재공학 (도시공학·도시방재·방재안전)",
  "자율협력주행 기반의 도로안전공학",
  "스마트 모빌리티 (자율주행자동차, PM, 초소형전기차, UAM)",
  "4차 산업혁명 기반의 도로유지관리",
];

export default function CompanyPage() {
  return (
    <>
      <PageHero
        eyebrow="COMPANY"
        title="회사소개"
        description="(주)아이큐온은 교통공학 전문가가 설립한 AI 교통 데이터 기업입니다. 정확한 교통 데이터로 더 안전하고 효율적인 도로를 만듭니다."
      />

      {/* 대표 소개 */}
      <section className="mx-auto max-w-6xl px-5 py-20">
        <SectionTitle eyebrow="CEO" title={`대표이사 ${company.ceo}`} />
        <div className="grid gap-10 md:grid-cols-2">
          <div>
            <h3 className="font-bold text-ink">주요 경력</h3>
            <ul className="mt-4 space-y-2">
              {ceoCareer.map((c) => (
                <li key={c} className="flex gap-3">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                  {c}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-bold text-ink">주요 연구분야</h3>
            <ul className="mt-4 space-y-2">
              {research.map((r) => (
                <li key={r} className="flex gap-3">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                  {r}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            ["26건", "우수 논문상"],
            ["6건", "대표 논문상"],
            ["4건", "기관장상"],
            ["6건", "표창장"],
          ].map(([n, l]) => (
            <div key={l} className="rounded-2xl bg-brand-light py-6 text-center">
              <p className="text-2xl font-bold text-brand">{n}</p>
              <p className="mt-1 text-sm">{l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 연혁 */}
      <section className="bg-gray-50">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <SectionTitle eyebrow="HISTORY" title="회사 연혁" />
          <ol className="relative ml-2 border-l-2 border-brand/30">
            {history.map((h) => (
              <li key={h.date} className="relative pb-8 pl-8 last:pb-0">
                <span className="absolute top-1.5 -left-[7px] h-3 w-3 rounded-full bg-brand" />
                <p className="text-sm font-bold text-brand">{h.date}</p>
                <p className="mt-1 text-ink">{h.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 오시는 길 */}
      <section className="mx-auto max-w-6xl px-5 py-20">
        <SectionTitle eyebrow="LOCATION" title="찾아오시는 길" />
        <dl className="grid gap-4 rounded-2xl border border-gray-200 p-6 md:grid-cols-[120px_1fr]">
          <dt className="font-bold text-ink">주소</dt>
          <dd>{company.address}</dd>
          <dt className="font-bold text-ink">이메일</dt>
          <dd>{company.email}</dd>
        </dl>
        <a
          href={`https://map.naver.com/p/search/${encodeURIComponent("빛고을창업스테이션")}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-block text-sm font-medium text-brand hover:underline"
        >
          네이버 지도에서 보기 →
        </a>
      </section>
    </>
  );
}
