import Image from "next/image";
import { company } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="bg-ink text-sm text-gray-400">
      <div className="mx-auto max-w-6xl px-5 py-10">
        <Image src="/logo-white.png" alt="AIQon" width={120} height={20} />
        <div className="mt-6 space-y-1 leading-relaxed">
          <p>
            상호 : {company.name} <span className="mx-2 text-gray-600">|</span> 대표 :{" "}
            {company.ceo} <span className="mx-2 text-gray-600">|</span> 사업자등록번호 :{" "}
            {company.bizNumber}
          </p>
          <p>{company.address}</p>
          <p>이메일 : {company.email}</p>
        </div>
        <p className="mt-6 text-xs text-gray-500">
          COPYRIGHT © 2025 AIQON CO., LTD. ALL RIGHTS RESERVED.
        </p>
      </div>
    </footer>
  );
}
