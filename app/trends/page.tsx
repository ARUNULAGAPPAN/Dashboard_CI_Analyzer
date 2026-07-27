"use client";

import Topbar from "@/components/Topbar";
import StatCard from "@/components/StatCard";
import { ANALYTICS_SUMMARY, TREND_DATA } from "@/lib/mock-data";
import { CHART_COLORS, CATEGORY_LABELS } from "@/lib/utils";
import type { FailureCategory } from "@/lib/types";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
} from "recharts";
import {
  TrendingUp,
  Target,
  Timer,
  CheckCircle2,
} from "lucide-react";

const CATEGORIES: FailureCategory[] = [
  "developer_error",
  "infrastructure",
  "upstream_dependency",
  "flaky_test",
  "configuration",
];

// Pie chart data
const pieData = CATEGORIES.map((cat) => ({
  name: CATEGORY_LABELS[cat],
  value: ANALYTICS_SUMMARY.by_category[cat].count,
  color: CHART_COLORS[cat],
}));

export default function TrendsPage() {
  const stats = ANALYTICS_SUMMARY;

  return (
    <div className="flex flex-col flex-1">
      <Topbar title="Trends & Analytics" subtitle="Last 30 days across all projects" />

      <main className="flex-1 p-6 space-y-6">
        {/* KPI cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Total Failures"
            value={stats.total_failures}
            sub="in last 30 days"
            accent="border-slate-400"
            icon={<TrendingUp size={18} />}
          />
          <StatCard
            label="Classify Accuracy"
            value={`${Math.round(stats.accuracy_rate * 100)}%`}
            sub="from developer feedback"
            accent="border-green-500"
            icon={<Target size={18} />}
          />
          <StatCard
            label="Avg Classify Time"
            value={`${stats.mean_time_to_classify_seconds}s`}
            sub="median per pipeline"
            accent="border-indigo-500"
            icon={<Timer size={18} />}
          />
          <StatCard
            label="Developer Errors"
            value={`${stats.by_category.developer_error.percentage}%`}
            sub={`${stats.by_category.developer_error.count} of ${stats.total_failures}`}
            accent="border-red-500"
            icon={<CheckCircle2 size={18} />}
          />
        </div>

        {/* Row 1: Stacked bar + Pie */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Stacked bar — failures by category over time */}
          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5">
            <h3 className="text-sm font-semibold text-slate-800 mb-1">Failures by Category Over Time</h3>
            <p className="text-xs text-slate-400 mb-4">Stacked count per bi-daily snapshot</p>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={TREND_DATA} margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #e2e8f0", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }}
                  cursor={{ fill: "#f8fafc" }}
                />
                <Legend wrapperStyle={{ fontSize: 11, paddingTop: 12 }} />
                {CATEGORIES.map((cat) => (
                  <Bar key={cat} dataKey={cat} name={CATEGORY_LABELS[cat]} stackId="a" fill={CHART_COLORS[cat]} radius={cat === "configuration" ? [3, 3, 0, 0] : undefined} />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Pie chart — overall breakdown */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <h3 className="text-sm font-semibold text-slate-800 mb-1">Overall Breakdown</h3>
            <p className="text-xs text-slate-400 mb-2">30-day distribution</p>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={72}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #e2e8f0" }}
                  formatter={(value: number, name: string) => [`${value} failures`, name]}
                />
              </PieChart>
            </ResponsiveContainer>
            {/* Legend */}
            <div className="space-y-1.5 mt-1">
              {pieData.map((d) => (
                <div key={d.name} className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 text-slate-600">
                    <span className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ backgroundColor: d.color }} />
                    {d.name}
                  </span>
                  <span className="font-semibold text-slate-700 tabular-nums">{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Row 2: Line chart — infra failures trend */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h3 className="text-sm font-semibold text-slate-800 mb-1">Non-Developer Failure Trend</h3>
          <p className="text-xs text-slate-400 mb-4">Infrastructure + upstream dependency over time — these cost the most developer time</p>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={TREND_DATA} margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #e2e8f0", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }}
              />
              <Legend wrapperStyle={{ fontSize: 11, paddingTop: 12 }} />
              <Line
                type="monotone"
                dataKey="infrastructure"
                name="Infrastructure"
                stroke={CHART_COLORS.infrastructure}
                strokeWidth={2}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />
              <Line
                type="monotone"
                dataKey="upstream_dependency"
                name="Upstream Dependency"
                stroke={CHART_COLORS.upstream_dependency}
                strokeWidth={2}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />
              <Line
                type="monotone"
                dataKey="flaky_test"
                name="Flaky Tests"
                stroke={CHART_COLORS.flaky_test}
                strokeWidth={2}
                strokeDasharray="5 3"
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Row 3: Category breakdown table */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-100">
            <h3 className="text-sm font-semibold text-slate-800">Category Breakdown</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-xs text-slate-500 uppercase tracking-wide">
                  <th className="text-left px-5 py-2.5 font-medium">Category</th>
                  <th className="text-left px-5 py-2.5 font-medium">Count</th>
                  <th className="text-left px-5 py-2.5 font-medium">Share</th>
                  <th className="text-left px-5 py-2.5 font-medium w-48">Distribution</th>
                  <th className="text-left px-5 py-2.5 font-medium">Action Required</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {CATEGORIES.map((cat) => {
                  const data = stats.by_category[cat];
                  return (
                    <tr key={cat} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-3">
                        <span className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: CHART_COLORS[cat] }} />
                          <span className="font-medium text-slate-700">{CATEGORY_LABELS[cat]}</span>
                        </span>
                      </td>
                      <td className="px-5 py-3 font-semibold text-slate-800 tabular-nums">{data.count}</td>
                      <td className="px-5 py-3 text-slate-600 tabular-nums">{data.percentage}%</td>
                      <td className="px-5 py-3">
                        <div className="w-40 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${data.percentage}%`, backgroundColor: CHART_COLORS[cat] }}
                          />
                        </div>
                      </td>
                      <td className="px-5 py-3 text-xs text-slate-500">
                        {cat === "developer_error" && "Fix code before re-pushing"}
                        {cat === "infrastructure" && "Platform team / auto-retry"}
                        {cat === "upstream_dependency" && "Wait & retry later"}
                        {cat === "flaky_test" && "Auto-retry / quarantine"}
                        {cat === "configuration" && "Review env vars & CI yaml"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
