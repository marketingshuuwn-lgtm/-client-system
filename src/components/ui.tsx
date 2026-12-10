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
      <span className="block text-sm font-medium text-ink-700 mb-1.5">
        {label} {required && <span className="text-red-500">*</span>}
      </span>
      <input
        type={type}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3.5 py-2.5 rounded-xl border border-ink-200 bg-white text-ink-900 text-sm placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 transition-all"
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
      <span className="block text-sm font-medium text-ink-700 mb-1.5">
        {label} {required && <span className="text-red-500">*</span>}
      </span>
      <select
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3.5 py-2.5 rounded-xl border border-ink-200 bg-white text-ink-900 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 transition-all appearance-none bg-no-repeat"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2'><path d='M6 9l6 6 6-6'/></svg>\")",
          backgroundPosition: "left 0.75rem center",
          backgroundSize: "1.25rem",
          paddingLeft: "2.5rem",
        }}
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
      <span className="block text-sm font-medium text-ink-700 mb-1.5">
        {label} {required && <span className="text-red-500">*</span>}
      </span>
      <select
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3.5 py-2.5 rounded-xl border border-ink-200 bg-white text-ink-900 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 transition-all appearance-none bg-no-repeat"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2'><path d='M6 9l6 6 6-6'/></svg>\")",
          backgroundPosition: "left 0.75rem center",
          backgroundSize: "1.25rem",
          paddingLeft: "2.5rem",
        }}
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
      <span className="block text-sm font-medium text-ink-700 mb-1.5">
        {label}
      </span>
      <textarea
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={3}
        className="w-full px-3.5 py-2.5 rounded-xl border border-ink-200 bg-white text-ink-900 text-sm placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 transition-all resize-y"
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
    primary:
      "bg-brand-600 text-white hover:bg-brand-700 shadow-sm shadow-brand-600/20",
    secondary:
      "bg-white text-ink-700 border border-ink-200 hover:bg-ink-50",
    danger:
      "bg-red-600 text-white hover:bg-red-700 shadow-sm shadow-red-600/20",
    ghost: "text-ink-600 hover:bg-ink-100",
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
  // clients
  "نشط": "bg-emerald-50 text-emerald-700 border-emerald-200",
  "متوقف": "bg-ink-100 text-ink-600 border-ink-200",
  "محتمل": "bg-amber-50 text-amber-700 border-amber-200",
  // services
  "جاري": "bg-blue-50 text-blue-700 border-blue-200",
  "مكتمل": "bg-emerald-50 text-emerald-700 border-emerald-200",
  "منتهي": "bg-ink-100 text-ink-600 border-ink-200",
  "ملغي": "bg-red-50 text-red-700 border-red-200",
  // payments
  "مدفوع كامل": "bg-emerald-50 text-emerald-700 border-emerald-200",
  "جزئي": "bg-blue-50 text-blue-700 border-blue-200",
  "متأخر": "bg-red-50 text-red-700 border-red-200",
  "قادم": "bg-amber-50 text-amber-700 border-amber-200",
};

export function Badge({ status }: { status: string }) {
  const color =
    statusColors[status] || "bg-ink-100 text-ink-600 border-ink-200";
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
