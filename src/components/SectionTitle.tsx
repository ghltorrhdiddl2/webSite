export default function SectionTitle({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-10">
      <p className="text-sm font-bold tracking-widest text-brand">{eyebrow}</p>
      <h2 className="mt-2 text-2xl font-bold text-ink md:text-3xl">{title}</h2>
      {description && <p className="mt-3 leading-relaxed">{description}</p>}
    </div>
  );
}
