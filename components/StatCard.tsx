import type { ReactNode } from "react";

interface StatCardProps {
  label: string;
  value: string | number;
  sub?: string;
  icon?: ReactNode;
  iconBg?: string;   // Tailwind bg class for icon container
  trend?: { value: string; up: boolean };
}

export default function StatCard({ label, value, sub, icon, iconBg = "bg-indigo-50 text-indigo-600", trend }: StatCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold tracking-widest uppercase text-slate-400">{label}</p>
          <p className="text-[28px] font-bold text-slate-900 mt-1.5 leading-none tabular-nums tracking-tight">{value}</p>
          {sub && (
            <p className="text-[12px] text-slate-400 mt-1.5 font-normal">{sub}</p>
          )}
          {trend && (
            <p className={`text-[12px] font-medium mt-1.5 ${trend.up ? "text-emerald-600" : "text-red-500"}`}>
              {trend.up ? "↑" : "↓"} {trend.value} vs last period
            </p>
          )}
        </div>
        {icon && (
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${iconBg}`}>
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}
