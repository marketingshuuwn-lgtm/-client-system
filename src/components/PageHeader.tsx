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
    <div className="flex items-center justify-between flex-wrap gap-3 px-8 py-6 border-b border-[#dfe5dc] bg-[#fafbf7]">
      <div>
        <h1 className="text-2xl font-bold text-[#202e28]">{title}</h1>
        {subtitle && (
          <p className="text-sm text-[#667068] mt-1">{subtitle}</p>
        )}
      </div>
      {action}
    </div>
  );
}
