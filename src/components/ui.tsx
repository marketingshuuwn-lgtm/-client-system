"use client";

import clsx from "clsx";

export function TextField({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  required,
}: {
  label: string;
  value: string | number | undefined;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-[#35403a] mb-1.5">
        {label} {required && <span className="text-red-500">*</span>}
      </span>
      <input
        type={type}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3.5 py-2.5 rounded-xl border border-[#dfe5dc] bg-white text-[#202e28] text-sm placeholder:text-[#8a9688] focus:outline-none focus:ring-2 focus:ring-[#194c3c]/30 focus:border-[#194c3c] transition-all"
      />
    </label>
  );
}

export function SelectField({
  label,
  value,
  onChange,
  options,
  required,
}: {
  label: string;
  value: string | undefined;
  onChange: (v: string) => void;
  options: string[];
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-[#35403a] mb-1.5">
        {label} {required && <span className="text-red-500">*</span>}
      </span>
      <select
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3.5 py-2.5 rounded-xl border border-[#dfe5dc] bg-white text-[#202e28] text-sm focus:outline-none focus:ring-2 focus:ring-[#194c3c]/30 focus:border-[#194c3c] transition-all"
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}

export function SelectFieldKV({
  label,
  value,
  onChange,
  options,
  required,
  placeholder,
}: {
  label: string;
  value: string | undefined;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  required?: boolean;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-[#35403a] mb-1.5">
        {label} {required && <span className="text-red-500">*</span>}
      </span>
      <select
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3.5 py-2.5 rounded-xl border border-[#dfe5dc] bg-white text-[#202e28] text-sm focus:outline-none focus:ring-2 focus:ring-[#194c3c]/30 focus:border-[#194c3c] transition-all"
      >
        {placeholder && <option value="">{placeholder}</option>}
        {!placeholder && <option value="">— اختر —</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function TextArea({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string | undefined;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-[#35403a] mb-1.5">{label}</span>
      <textarea
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={3}
        className="w-full px-3.5 py-2.5 rounded-xl border border-[#dfe5dc] bg-white text-[#202e28] text-sm placeholder:text-[#8a9688] focus:outline-none focus:ring-2 focus:ring-[#194c3c]/30 focus:border-[#194c3c] transition-all resize-y"
      />
    </label>
  );
}

export function Button({
  children,
  onClick,
  variant = "primary",
  size = "md",
  type = "button",
  disabled,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "danger" | "ghost";
  size?: "sm" | "md";
  type?: "button" | "submit";
  disabled?: boolean;
}) {
  const variants = {
    primary: "bg-[#194c3c] text-[#fafbf7] hover:bg-[#143d30] shadow-sm",
    secondary: "bg-white text-[#35403a] border border-[#dfe5dc] hover:bg-[#eef2e9]",
    danger: "bg-red-600 text-white hover:bg-red-700 shadow-sm",
    ghost: "text-[#667068] hover:bg-[#eef2e9]",
  };
  const sizes = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-4 py-2.5 text-sm",
  };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={clsx(
        "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed",
        variants[variant],
        sizes[size]
      )}
    >
      {children}
    </button>
  );
}

const statusColors: Record<string, string> = {
  نشط: "bg-emerald-50 text-emerald-700 border-emerald-200",
  متوقف: "bg-[#eef2e9] text-[#667068] border-[#dfe5dc]",
  محتمل: "bg-amber-50 text-amber-700 border-amber-200",
  جاري: "bg-blue-50 text-blue-700 border-blue-200",
  مكتمل: "bg-emerald-50 text-emerald-700 border-emerald-200",
  منتهي: "bg-[#eef2e9] text-[#667068] border-[#dfe5dc]",
  ملغي: "bg-red-50 text-red-700 border-red-200",
  مسددة: "bg-emerald-50 text-emerald-700 border-emerald-200",
  "بدون إيصال": "bg-slate-50 text-slate-700 border-slate-200",
  مطلوبة: "bg-red-50 text-red-700 border-red-200",
  منتظرة: "bg-amber-50 text-amber-700 border-amber-200",
};

export function Badge({ status }: { status: string }) {
  const color =
    statusColors[status] || "bg-[#eef2e9] text-[#667068] border-[#dfe5dc]";
  return (
    <span
      className={clsx(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border",
        color
      )}
    >
      {status}
    </span>
  );
}

/** شارة سوق لي مع العدد */
export function SouqLiBadge({ count }: { count: number }) {
  if (!count || count < 1) return null;
  return (
    <span
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#194c3c] text-[#d4ef9a] border border-[#194c3c]"
      title={`جلب ${count} عميل`}
    >
      سوق لي
      <span className="min-w-[1.1rem] h-4 px-1 rounded-full bg-[#d4ef9a] text-[#194c3c] text-[10px] flex items-center justify-center">
        {count}
      </span>
    </span>
  );
}
