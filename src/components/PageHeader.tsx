"use client";

export default function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between flex-wrap gap-3 px-8 py-6 border-b border-ink-100 bg-white">
      <div>
        <h1 className="text-2xl font-bold text-ink-900">{title}</h1>
        {subtitle && (
          <p className="text-sm text-ink-500 mt-1">{subtitle}</p>
        )}
      </div>
      {action}
    </div>
  );
}
