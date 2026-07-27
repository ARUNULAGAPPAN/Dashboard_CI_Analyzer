import type { ReactNode } from "react";

interface StatCardProps {
  label: string;
  value: string | number;
  sub?: string;
  icon?: ReactNode;
  accent?: string; // Tailwind border-l colour class
}

export default function StatCard({ label, value, sub, icon, accent = "border-indigo-500" }: StatCardProps) {
  return (
    <div className={`bg-white rounded-xl border border-slate-200 p-5 border-l-4 ${accent} flex items-start gap-4`}>
      {icon && (
        <div className="mt-0.5 w-9 h-9 rounded-lg bg-slate-50 flex items-center justify-center text-slate-500 flex-shrink-0">
          {icon}
        </div>
      )}
      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{label}</p>
        <p className="text-2xl font-bold text-slate-900 mt-0.5 tabular-nums">{value}</p>
        {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}
