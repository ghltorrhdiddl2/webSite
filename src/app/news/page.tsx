import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import { news } from "@/lib/news";

export const metadata: Metadata = { title: "소식" };

export default function NewsPage() {
  return (
    <>
      <PageHero eyebrow="NEWS" title="소식" description="(주)아이큐온의 새로운 이야기를 전해드립니다." />
      <section className="mx-auto max-w-6xl px-5 py-20">
        <ul className="divide-y divide-gray-200 border-y border-gray-200">
          {news.map((n) => (
            <li key={n.title} className="py-6">
              <div className="flex items-center gap-3 text-sm">
                <span className="rounded-full bg-brand-light px-3 py-0.5 font-bold text-brand">
                  {n.category}
                </span>
                <span className="text-gray-500">{n.date}</span>
              </div>
              <h2 className="mt-3 text-lg font-bold text-ink">{n.title}</h2>
              <p className="mt-1 text-sm leading-relaxed">{n.summary}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
