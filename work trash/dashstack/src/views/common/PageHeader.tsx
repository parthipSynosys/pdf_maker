export default function PageHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-bold text-ink-900 md:text-[28px]">{title}</h1>
      {subtitle && <p className="mt-1 text-sm text-ink-300">{subtitle}</p>}
    </div>
  );
}
