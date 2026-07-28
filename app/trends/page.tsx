"use client";

import { useState, useEffect } from "react";
import Topbar from "@/components/Topbar";
import StatCard from "@/components/StatCard";
import { fetchAnalytics } from "@/lib/api";
import { CHART_COLORS, CATEGORY_LABELS } from "@/lib/utils";
import type { FailureCategory } from "@/lib/types";
import type { AnalyticsSummary } from "@/lib/types";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  PieChart,
  Pie,
  ResponsiveContainer,
} from "recharts";
import {
  TrendingUp,
  ShieldAlert,
  Timer,
  Bug,
  RotateCcw,
  ArrowUpRight,
  Activity,
  RefreshCw,
} from "lucide-react";

const CATEGORIES: FailureCategory[] = [
  "developer_error",
  "infrastructure",
  "upstream_dependency",
  "flaky_test",
  "configuration",
];

// ─── Chart card wrapper ───────────────────────────────────────────────────────

function ChartCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <div className="px-6 pt-5 pb-3 border-b border-slate-100">
        <h3 className="text-[14px] font-semibold text-slate-800 tracking-tight">{title}</h3>
        <p className="text-[12px] text-slate-400 mt-0.5">{subtitle}</p>
      </div>
      <div className="p-6 pt-5">{children}</div>
    </div>
  );
}

// ─── Custom bar tooltip ───────────────────────────────────────────────────────

function BarTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { value?: number; payload?: { color: string } }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  const color = payload[0]?.payload?.color;
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-xl px-4 py-3 min-w-[160px]">
      <p className="text-[12px] font-semibold text-slate-700 mb-1">{label}</p>
      <div className="flex items-center gap-2">
        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
        <span className="text-[13px] font-bold text-slate-900 tabular-nums">
          {payload[0]?.value} failures
        </span>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function TrendsPage() {
  const [stats, setStats] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const s = await fetchAnalytics();
      setStats(s);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  // Data derived from category counts — no time axis
  const barData = stats
    ? CATEGORIES.map((cat) => ({
        name: CATEGORY_LABELS[cat],
        count: stats.by_category[cat].count,
        pct: stats.by_category[cat].percentage,
        color: CHART_COLORS[cat],
      }))
    : [];

  const pieData = barData;

  // Developer vs non-developer split for the two-slice donut
  const devCount = stats?.by_category.developer_error.count ?? 0;
  const nonDevCount = (stats?.total_failures ?? 0) - devCount;
  const splitData = [
    { name: "Developer Error", value: devCount, color: CHART_COLORS.developer_error },
    { name: "Not Developer's Fault", value: nonDevCount, color: "#e2e8f0" },
  ];

  return (
    <div className="flex flex-col flex-1">
      <Topbar
        title="Trends & Analytics"
        subtitle="Failure breakdown from classified CI job logs"
      />

      <main className="flex-1 p-6 space-y-6">

        {/* Refresh */}
        <div className="flex justify-end">
          <button
            onClick={load}
            className="flex items-center gap-1.5 text-[12px] text-slate-400 hover:text-indigo-600 transition-colors font-medium"
          >
            <RefreshCw size={12} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {loading && (
          <div className="flex items-center justify-center gap-3 py-24">
            <div className="w-5 h-5 border-2 border-indigo-500/30 border-t-indigo-600 rounded-full animate-spin" />
            <span className="text-[13px] text-slate-400 font-medium">Loading analytics…</span>
          </div>
        )}

        {!loading && stats && (
          <>
            {/* ── KPI cards ── */}
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
              <StatCard
                label="Total Failures"
                value={stats.total_failures.toLocaleString()}
                sub="from all classified jobs"
                icon={<TrendingUp size={18} strokeWidth={2} />}
                iconBg="bg-slate-100 text-slate-600"
              />
              <StatCard
                label="Developer Errors"
                value={`${stats.by_category.developer_error.percentage}%`}
                sub={`${stats.by_category.developer_error.count} of ${stats.total_failures} jobs`}
                icon={<Bug size={18} strokeWidth={2} />}
                iconBg="bg-red-50 text-red-600"
              />
              <StatCard
                label="Classify Accuracy"
                value={`${Math.round(stats.accuracy_rate * 100)}%`}
                sub="based on developer feedback"
                icon={<ShieldAlert size={18} strokeWidth={2} />}
                iconBg="bg-emerald-50 text-emerald-600"
              />
              <StatCard
                label="Avg Classify Time"
                value={`${stats.mean_time_to_classify_seconds}s`}
                sub="median per pipeline"
                icon={<Timer size={18} strokeWidth={2} />}
                iconBg="bg-indigo-50 text-indigo-600"
              />
            </div>

            {/* ── Row 1: Horizontal bar + Developer split donut ── */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">

              {/* Horizontal bar — failures per category */}
              <div className="xl:col-span-2">
                <ChartCard
                  title="Failures per Category"
                  subtitle="Total classified failures per failure type across all jobs"
                >
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart
                      data={barData}
                      layout="vertical"
                      margin={{ top: 0, right: 24, left: 8, bottom: 0 }}
                      barSize={20}
                    >
                      <CartesianGrid horizontal={false} stroke="#f1f5f9" />
                      <XAxis
                        type="number"
                        tick={{ fontSize: 11, fill: "#94a3b8", fontFamily: "Inter" }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        type="category"
                        dataKey="name"
                        tick={{ fontSize: 12, fill: "#475569", fontFamily: "Inter", fontWeight: 500 }}
                        tickLine={false}
                        axisLine={false}
                        width={140}
                      />
                      <Tooltip content={<BarTooltip />} cursor={{ fill: "#f8fafc" }} />
                      <Bar dataKey="count" name="Failures" radius={[0, 6, 6, 0]}>
                        {barData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </ChartCard>
              </div>

              {/* Developer vs Non-developer donut */}
              <ChartCard
                title="Developer vs Non-Developer"
                subtitle="Portion of failures caused by developer code vs infrastructure"
              >
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie
                      data={splitData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={78}
                      paddingAngle={3}
                      dataKey="value"
                      strokeWidth={0}
                    >
                      {splitData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const d = payload[0].payload;
                        const pct = stats.total_failures
                          ? Math.round((d.value / stats.total_failures) * 100)
                          : 0;
                        return (
                          <div className="bg-white border border-slate-200 rounded-xl shadow-xl p-3 text-center min-w-[140px]">
                            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">{d.name}</p>
                            <p className="text-[22px] font-bold text-slate-900 tabular-nums mt-0.5">{pct}%</p>
                            <p className="text-[12px] text-slate-400">{d.value} failures</p>
                          </div>
                        );
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>

                {/* Centre label */}
                <div className="text-center -mt-2 mb-4">
                  <p className="text-[28px] font-bold text-red-500 tabular-nums leading-none">
                    {stats.by_category.developer_error.percentage}%
                  </p>
                  <p className="text-[12px] text-slate-400 mt-1">developer-caused</p>
                </div>

                <div className="space-y-2 border-t border-slate-100 pt-3">
                  {splitData.map((d) => {
                    const pct = stats.total_failures
                      ? Math.round((d.value / stats.total_failures) * 100)
                      : 0;
                    return (
                      <div key={d.name} className="flex items-center justify-between">
                        <span className="flex items-center gap-2 text-[12px] text-slate-600 font-medium">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                          {d.name}
                        </span>
                        <span className="text-[13px] font-bold text-slate-700 tabular-nums">{pct}%</span>
                      </div>
                    );
                  })}
                </div>
              </ChartCard>
            </div>

            {/* ── Row 2: All-category full donut ── */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
              <ChartCard
                title="Full Category Distribution"
                subtitle="Proportional breakdown across all 5 failure types"
              >
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={82}
                      paddingAngle={3}
                      dataKey="count"
                      strokeWidth={0}
                    >
                      {pieData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const d = payload[0].payload;
                        return (
                          <div className="bg-white border border-slate-200 rounded-xl shadow-xl p-3 text-center">
                            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">{d.name}</p>
                            <p className="text-[20px] font-bold text-slate-900 tabular-nums mt-0.5">{d.count}</p>
                            <p className="text-[12px] text-slate-400">{d.pct}% of total</p>
                          </div>
                        );
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2 mt-3">
                  {pieData.map((d) => (
                    <div key={d.name} className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-[12px] text-slate-600 font-medium">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                        {d.name}
                      </span>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${d.pct}%`, backgroundColor: d.color }} />
                        </div>
                        <span className="text-[12px] font-semibold text-slate-700 tabular-nums w-8 text-right">{d.pct}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </ChartCard>

              {/* ── Breakdown table ── */}
              <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                  <div>
                    <h3 className="text-[14px] font-semibold text-slate-800 tracking-tight">Category Breakdown</h3>
                    <p className="text-[12px] text-slate-400 mt-0.5">Counts, share, and recommended action per failure type</p>
                  </div>
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
                    {stats.total_failures.toLocaleString()} total
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-slate-50/80 text-[11px] text-slate-400 uppercase tracking-widest font-semibold">
                        <th className="text-left px-6 py-3 border-b border-slate-100">Category</th>
                        <th className="text-right px-4 py-3 border-b border-slate-100">Count</th>
                        <th className="text-right px-4 py-3 border-b border-slate-100">Share</th>
                        <th className="px-6 py-3 border-b border-slate-100 w-36">Bar</th>
                        <th className="text-left px-6 py-3 border-b border-slate-100">Recommended Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {CATEGORIES.map((cat) => {
                        const data = stats.by_category[cat];
                        const actions: Record<FailureCategory, { text: string; icon: React.ReactNode }> = {
                          developer_error:     { text: "Fix code. Use Agent Fix on feed page",    icon: <Bug size={12} /> },
                          infrastructure:      { text: "Escalate to platform team or auto-retry", icon: <ShieldAlert size={12} /> },
                          upstream_dependency: { text: "Wait for registry / retry pipeline",       icon: <RotateCcw size={12} /> },
                          flaky_test:          { text: "Enable auto-retry or quarantine test",     icon: <Activity size={12} /> },
                          configuration:       { text: "Review env vars and CI yaml",              icon: <ArrowUpRight size={12} /> },
                        };
                        const action = actions[cat];
                        return (
                          <tr key={cat} className="hover:bg-slate-50/60 transition-colors">
                            <td className="px-6 py-3.5">
                              <span className="flex items-center gap-2.5">
                                <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: CHART_COLORS[cat] }} />
                                <span className="text-[13px] font-semibold text-slate-700">{CATEGORY_LABELS[cat]}</span>
                              </span>
                            </td>
                            <td className="px-4 py-3.5 text-right">
                              <span className="text-[13px] font-bold text-slate-800 tabular-nums">{data.count}</span>
                            </td>
                            <td className="px-4 py-3.5 text-right">
                              <span className="text-[13px] font-semibold tabular-nums" style={{ color: CHART_COLORS[cat] }}>
                                {data.percentage}%
                              </span>
                            </td>
                            <td className="px-6 py-3.5">
                              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                <div
                                  className="h-full rounded-full transition-all duration-500"
                                  style={{ width: `${data.percentage}%`, backgroundColor: CHART_COLORS[cat] }}
                                />
                              </div>
                            </td>
                            <td className="px-6 py-3.5">
                              <span className="flex items-center gap-1.5 text-[12px] text-slate-500">
                                <span className="text-slate-400">{action.icon}</span>
                                {action.text}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
