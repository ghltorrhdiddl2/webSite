// 각 페이지 맨 위의 제목 영역입니다.
export default function PageHero({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <section className="bg-brand-light">
      <div className="mx-auto max-w-6xl px-5 py-16 md:py-20">
        <p className="text-sm font-bold tracking-widest text-brand">{eyebrow}</p>
        <h1 className="mt-3 text-3xl font-bold text-ink md:text-4xl">{title}</h1>
        {description && (
          <p className="mt-4 max-w-2xl leading-relaxed text-gray-text">{description}</p>
        )}
      </div>
    </section>
  );
}
