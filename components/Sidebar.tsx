"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid,
  LineChart,
  GitPullRequest,
  Cpu,
} from "lucide-react";

const NAV_ITEMS = [
  {
    href: "/",
    label: "Pipeline Feed",
    icon: LayoutGrid,
    description: "Live failure stream",
  },
  {
    href: "/trends",
    label: "Trends",
    icon: LineChart,
    description: "Analytics & charts",
  },
  {
    href: "/my-pipelines",
    label: "My Pipelines",
    icon: GitPullRequest,
    description: "Your recent runs",
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 w-64 flex flex-col z-20"
      style={{ background: "linear-gradient(180deg, #0f172a 0%, #111827 100%)" }}
    >
      {/* ── Brand ── */}
      <div className="flex items-center gap-3 px-5 h-16 border-b border-white/[0.06]">
        <div
          className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg"
          style={{ background: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)" }}
        >
          <Cpu size={16} className="text-white" strokeWidth={2} />
        </div>
        <div>
          <p className="text-white font-semibold text-sm tracking-tight leading-none">CI Classifier</p>
          <p className="text-slate-500 text-[11px] mt-0.5 tracking-wide uppercase font-medium">Failure Intelligence</p>
        </div>
      </div>

      {/* ── Nav label ── */}
      <div className="px-5 pt-6 pb-2">
        <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-600">Navigation</p>
      </div>

      {/* ── Nav links ── */}
      <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto pb-4">
        {NAV_ITEMS.map(({ href, label, icon: Icon, description }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl group relative ${
                active
                  ? "bg-indigo-600/20 text-white"
                  : "text-slate-400 hover:text-white hover:bg-white/[0.05]"
              }`}
            >
              {/* Active indicator bar */}
              {active && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-indigo-400 rounded-r-full" />
              )}

              <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                active
                  ? "bg-indigo-500/30 text-indigo-300"
                  : "bg-white/[0.04] text-slate-500 group-hover:bg-white/[0.08] group-hover:text-slate-300"
              }`}>
                <Icon size={15} strokeWidth={active ? 2.5 : 2} />
              </div>

              <div className="min-w-0">
                <p className={`text-sm font-medium leading-none ${active ? "text-white" : ""}`}>
                  {label}
                </p>
                <p className="text-[11px] text-slate-600 mt-0.5 group-hover:text-slate-500 truncate">
                  {description}
                </p>
              </div>
            </Link>
          );
        })}
      </nav>


    </aside>
  );
}
