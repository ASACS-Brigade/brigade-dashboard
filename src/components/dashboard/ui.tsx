import type { LucideIcon } from "lucide-react";

export function PageHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-6 flex flex-col gap-2">
      <p className="text-xs font-black uppercase tracking-[0.2em] text-[#b18422]">
        {eyebrow}
      </p>
      <h1 className="text-3xl font-black leading-tight text-slate-950 sm:text-4xl">
        {title}
      </h1>
      <p className="max-w-3xl text-sm leading-6 text-slate-600 sm:text-base">
        {description}
      </p>
    </div>
  );
}

export function StatCard({
  label,
  value,
  icon: Icon,
  tone = "blue",
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  tone?: "blue" | "gold" | "green" | "red";
}) {
  const tones = {
    blue: "bg-[#0f3157] text-white",
    gold: "bg-[#dfaa2b] text-white",
    green: "bg-emerald-600 text-white",
    red: "bg-red-600 text-white",
  };

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-black text-slate-950">{value}</p>
        </div>
        <span
          className={`flex h-12 w-12 items-center justify-center rounded-lg ${tones[tone]}`}
        >
          <Icon size={22} />
        </span>
      </div>
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const normalized = status.toLowerCase();
  const tone = normalized.includes("approved")
    ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
    : normalized.includes("rejected") || normalized.includes("archived")
      ? "bg-red-50 text-red-700 ring-red-200"
      : normalized.includes("published") || normalized.includes("replied")
        ? "bg-blue-50 text-blue-700 ring-blue-200"
        : "bg-amber-50 text-amber-700 ring-amber-200";

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-black uppercase ring-1 ${tone}`}
    >
      {status.replaceAll("_", " ")}
    </span>
  );
}

export function EmptyState({ label }: { label: string }) {
  return (
    <div className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center">
      <p className="text-sm font-semibold text-slate-500">{label}</p>
    </div>
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="grid gap-1.5 text-sm font-bold text-slate-700">
      {label}
      {children}
    </label>
  );
}

export function DashboardTabs<T extends string>({
  tabs,
  active,
  onChange,
}: {
  tabs: { value: T; label: string }[];
  active: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="mb-5 flex gap-2 overflow-x-auto rounded-lg border border-slate-200 bg-white p-1 shadow-sm">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          onClick={() => onChange(tab.value)}
          className={`min-h-10 min-w-max rounded-md px-4 text-sm font-black ${
            active === tab.value
              ? "bg-[#0f3157] text-white"
              : "text-slate-600 hover:bg-slate-50"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

export const inputClass =
  "min-h-11 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-[#dfaa2b] focus:ring-4 focus:ring-[#dfaa2b]/15";

export const textareaClass =
  "min-h-28 rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm font-medium leading-6 text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-[#dfaa2b] focus:ring-4 focus:ring-[#dfaa2b]/15";

export const primaryButtonClass =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#0f3157] px-4 text-sm font-black text-white transition hover:bg-[#164a7d] disabled:cursor-not-allowed disabled:opacity-50";
