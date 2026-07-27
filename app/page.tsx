"use client";

import { useState } from "react";
import Link from "next/link";
import Topbar from "@/components/Topbar";
import CategoryBadge from "@/components/CategoryBadge";
import StatCard from "@/components/StatCard";
import {
  PIPELINES,
  ANALYTICS_SUMMARY,
} from "@/lib/mock-data";
import {
  timeAgo,
  truncateSha,
  CATEGORY_DOT_COLORS,
  CATEGORY_LABELS,
} from "@/lib/utils";
import type { FailureCategory } from "@/lib/types";
import {
  GitBranch,
  Clock,
  AlertCircle,
  CheckCircle2,
  Loader2,
  ChevronRight,
  XCircle,
  Activity,
  Layers,
} from "lucide-react";

const FILTER_OPTIONS = ["all", "developer_error", "infrastructure", "upstream_dependency", "flaky_test", "configuration"] as const;
type FilterOption = typeof FILTER_OPTIONS[number];

export default function PipelineFeedPage() {
  const [filter, setFilter] = useState<FilterOption>("all");
  const [projectFilter, setProjectFilter] = useState("all");

  const projects = Array.from(new Set(PIPELINES.map((p) => p.project_name)));

  const filtered = PIPELINES.filter((p) => {
    if (projectFilter !== "all" && p.project_name !== projectFilter) return false;
    if (filter === "all") return true;
    return (
      p.overall_verdict === filter ||
      Object.entries(p.classification_summary).some(
        ([cat, count]) => cat === filter && count > 0
      )
    );
  });

  const stats = ANALYTICS_SUMMARY;

  return (
    <div className="flex flex-col flex-1">
      <Topbar
        title="Pipeline Feed"
        subtitle="Real-time CI failure classifications"
      />

      <main className="flex-1 p-6 space-y-6">
        {/* Summary stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Total Failures (30d)"
            value={stats.total_failures}
            sub="across all projects"
            accent="border-slate-400"
            icon={<XCircle size={18} />}
          />
          <StatCard
            label="Developer Errors"
            value={`${stats.by_category.developer_error.percentage}%`}
            sub={`${stats.by_category.developer_error.count} failures`}
            accent="border-red-500"
            icon={<AlertCircle size={18} />}
          />
          <StatCard
            label="Infra / Upstream"
            value={`${(stats.by_category.infrastructure.percentage + stats.by_category.upstream_dependency.percentage).toFixed(1)}%`}
            sub="not developer's fault"
            accent="border-orange-500"
            icon={<Activity size={18} />}
          />
          <StatCard
            label="Classify Accuracy"
            value={`${Math.round(stats.accuracy_rate * 100)}%`}
            sub={`avg ${stats.mean_time_to_classify_seconds}s to classify`}
            accent="border-green-500"
            icon={<CheckCircle2 size={18} />}
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Category filter pills */}
          <div className="flex flex-wrap gap-1.5">
            {FILTER_OPTIONS.map((opt) => (
              <button
                key={opt}
                onClick={() => setFilter(opt)}
                className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                  filter === opt
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                }`}
              >
                {opt === "all" ? "All" : CATEGORY_LABELS[opt as FailureCategory]}
              </button>
            ))}
          </div>

          {/* Project selector */}
          <select
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            className="ml-auto text-xs border border-slate-200 rounded-lg px-3 py-1.5 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
          >
            <option value="all">All projects</option>
            {projects.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>

        {/* Pipeline list */}
        <div className="space-y-3">
          {filtered.length === 0 && (
            <div className="text-center py-16 text-slate-400 text-sm">
              No pipelines match the selected filters.
            </div>
          )}
          {filtered.map((pipeline) => (
            <PipelineRow key={pipeline.id} pipeline={pipeline} />
          ))}
        </div>
      </main>
    </div>
  );
}

function PipelineRow({ pipeline }: { pipeline: typeof PIPELINES[0] }) {
  const hasFailures = pipeline.failed_jobs > 0;

  return (
    <Link href={`/pipelines/${pipeline.id}`}>
      <div className="bg-white rounded-xl border border-slate-200 hover:border-indigo-300 hover:shadow-sm transition-all cursor-pointer group">
        <div className="p-4 flex items-start gap-4">
          {/* Status icon */}
          <div className="mt-0.5 flex-shrink-0">
            {pipeline.processing_status === "completed" && hasFailures ? (
              <XCircle size={20} className="text-red-500" />
            ) : pipeline.processing_status === "completed" ? (
              <CheckCircle2 size={20} className="text-green-500" />
            ) : (
              <Loader2 size={20} className="text-slate-400 animate-spin" />
            )}
          </div>

          {/* Main content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-semibold text-slate-800 group-hover:text-indigo-600 transition-colors">
                    {pipeline.project_name}
                  </span>
                  <span className="text-slate-300">/</span>
                  <code className="text-xs font-mono bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                    {truncateSha(pipeline.commit_sha)}
                  </code>
                  <CategoryBadge category={pipeline.overall_verdict} size="sm" />
                </div>
                <p className="text-sm text-slate-600 mt-0.5 truncate">{pipeline.commit_title}</p>
              </div>

              <ChevronRight size={16} className="text-slate-300 group-hover:text-indigo-400 transition-colors flex-shrink-0 mt-1" />
            </div>

            {/* Meta row */}
            <div className="flex items-center gap-4 mt-2 text-xs text-slate-400 flex-wrap">
              <span className="flex items-center gap-1">
                <GitBranch size={12} />
                {pipeline.ref}
              </span>
              <span className="flex items-center gap-1">
                <Layers size={12} />
                {pipeline.failed_jobs}/{pipeline.total_jobs} jobs failed
              </span>
              <span className="flex items-center gap-1">
                <Clock size={12} />
                {timeAgo(pipeline.failed_at)}
              </span>
              <span className="text-slate-500">{pipeline.triggered_by}</span>
            </div>

            {/* Classification breakdown mini-bar */}
            {hasFailures && (
              <div className="flex items-center gap-1.5 mt-3">
                {(Object.entries(pipeline.classification_summary) as [FailureCategory, number][])
                  .filter(([, count]) => count > 0)
                  .map(([cat, count]) => (
                    <span
                      key={cat}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs border ${
                        {
                          developer_error: "bg-red-50 text-red-700 border-red-200",
                          infrastructure: "bg-orange-50 text-orange-700 border-orange-200",
                          upstream_dependency: "bg-yellow-50 text-yellow-700 border-yellow-200",
                          flaky_test: "bg-purple-50 text-purple-700 border-purple-200",
                          configuration: "bg-blue-50 text-blue-700 border-blue-200",
                        }[cat]
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${CATEGORY_DOT_COLORS[cat]}`} />
                      {count}× {CATEGORY_LABELS[cat]}
                    </span>
                  ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
