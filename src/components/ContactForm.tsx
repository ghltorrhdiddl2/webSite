"use client";

import { useState } from "react";

// 문의 폼 화면입니다.
// "보내기"를 누르면 /api/contact (src/app/api/contact/route.ts) 로 내용이 전송됩니다.
// 백엔드가 받은 내용을 DB에 저장하는 부분은 route.ts 에서 추가하면 됩니다.

type Status = "idle" | "sending" | "done" | "error";

const inputClass =
  "w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";

export default function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "전송에 실패했습니다.");
      setStatus("done");
      setMessage("문의가 접수되었습니다. 빠르게 답변드리겠습니다.");
      form.reset();
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "전송에 실패했습니다.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-5 md:grid-cols-2">
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-ink">이름 *</span>
          <input name="name" required className={inputClass} />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-ink">회사·기관명</span>
          <input name="organization" className={inputClass} />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-ink">이메일 *</span>
          <input name="email" type="email" required className={inputClass} />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-ink">연락처</span>
          <input name="phone" type="tel" className={inputClass} />
        </label>
      </div>
      <label className="block">
        <span className="mb-2 block text-sm font-medium text-ink">문의 내용 *</span>
        <textarea name="message" required rows={6} className={inputClass} />
      </label>
      <label className="flex items-start gap-2 text-sm">
        <input name="agree" type="checkbox" required className="mt-1 accent-brand" />
        <span>문의 답변을 위한 개인정보(이름, 이메일, 연락처) 수집·이용에 동의합니다.</span>
      </label>
      <button
        type="submit"
        disabled={status === "sending"}
        className="rounded-full bg-brand px-8 py-3 font-medium text-white hover:bg-brand-dark disabled:opacity-50"
      >
        {status === "sending" ? "보내는 중..." : "보내기"}
      </button>
      {(status === "done" || status === "error") && (
        <p className={status === "done" ? "text-brand" : "text-red-600"} role="status">
          {message}
        </p>
      )}
    </form>
  );
}
