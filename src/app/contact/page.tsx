import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import ContactForm from "@/components/ContactForm";
import { company } from "@/lib/site";

export const metadata: Metadata = { title: "문의하기" };

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="CONTACT"
        title="문의하기"
        description="교통량 조사, AIQ T 도입, 협력 제안 등 무엇이든 물어보세요."
      />
      <section className="mx-auto grid max-w-6xl gap-12 px-5 py-20 md:grid-cols-[1fr_320px]">
        <ContactForm />
        <aside className="h-fit rounded-2xl bg-brand-light p-6 text-sm leading-relaxed">
          <h2 className="text-base font-bold text-ink">연락처</h2>
          <p className="mt-4 font-bold text-ink">이메일</p>
          <p>{company.email}</p>
          <p className="mt-4 font-bold text-ink">주소</p>
          <p>{company.address}</p>
        </aside>
      </section>
    </>
  );
}
