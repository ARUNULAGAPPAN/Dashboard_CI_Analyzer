"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  GitBranch,
  BarChart3,
  FlaskConical,
  User,
  Zap,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Pipeline Feed", icon: LayoutDashboard },
  { href: "/trends", label: "Trends", icon: BarChart3 },
  { href: "/flaky-tests", label: "Flaky Tests", icon: FlaskConical },
  { href: "/my-pipelines", label: "My Pipelines", icon: User },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 w-60 bg-slate-900 flex flex-col z-20">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 h-16 border-b border-slate-700/60">
        <div className="w-7 h-7 rounded-lg bg-indigo-500 flex items-center justify-center flex-shrink-0">
          <Zap size={15} className="text-white" />
        </div>
        <div>
          <p className="text-white font-semibold text-sm leading-tight">CI Classifier</p>
          <p className="text-slate-400 text-xs leading-tight">Failure Intelligence</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? "bg-indigo-600 text-white"
                  : "text-slate-400 hover:text-white hover:bg-slate-800"
              }`}
            >
              <Icon size={16} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-4 py-4 border-t border-slate-700/60">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-full bg-indigo-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            VA
          </div>
          <div className="min-w-0">
            <p className="text-slate-200 text-xs font-medium truncate">vishaal.a</p>
            <p className="text-slate-500 text-xs truncate">appian/prod</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
