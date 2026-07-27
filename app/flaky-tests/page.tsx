"use client";

import { useState } from "react";
import Topbar from "@/components/Topbar";
import StatCard from "@/components/StatCard";
import { FLAKY_TESTS } from "@/lib/mock-data";
import { formatDate } from "@/lib/utils";
import {
  FlaskConical,
  TrendingUp,
  GitBranch,
  Clock,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  RotateCcw,
} from "lucide-react";

export default function FlakyTestsPage() {
  const [sortBy, setSortBy] = useState<"failure_count" | "flaky_rate">("failure_count");
  const [expandedJob, setExpandedJob] = useState<string | null>(null);

  const sorted = [...FLAKY_TESTS].sort((a, b) =>
    sortBy === "failure_count"
      ? b.failure_count - a.failure_count
      : b.flaky_rate - a.flaky_rate
  );

  const totalFlakyFailures = FLAKY_TESTS.reduce((sum, t) => sum + t.failure_count, 0);
  const avgFlakyRate = (
    FLAKY_TESTS.reduce((sum, t) => sum + t.flaky_rate, 0) / FLAKY_TESTS.length
  ).toFixed(2);
  const affectedProjects = new Set(FLAKY_TESTS.map((t) => t.project_name)).size;

  return (
    <div className="flex flex-col flex-1">
      <Topbar title="Flaky Tests" subtitle="Jobs that fail intermittently without code changes" />

      <main className="flex-1 p-6 space-y-6">
        {/* KPI cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard
            label="Total Flaky Failures"
            value={totalFlakyFailures}
            sub="in last 30 days"
            accent="border-purple-500"
            icon={<FlaskConical size={18} />}
          />
          <StatCard
            label="Avg Flaky Rate"
            value={`${Math.round(Number(avgFlakyRate) * 100)}%`}
            sub="of runs result in flake"
            accent="border-orange-400"
            icon={<TrendingUp size={18} />}
          />
          <StatCard
            label="Affected Projects"
            value={affectedProjects}
            sub="projects with flaky jobs"
            accent="border-indigo-500"
            icon={<GitBranch size={18} />}
          />
        </div>

        {/* Info banner */}
        <div className="bg-purple-50 border border-purple-200 rounded-xl px-4 py-3 flex items-start gap-3">
          <AlertTriangle size={15} className="text-purple-500 mt-0.5 flex-shrink-0" />
          <div className="text-xs text-purple-700">
            <span className="font-semibold">Flaky tests</span> are detected when the same job fails without any code change from the developer — or passes on retry. They waste CI resources and erode trust in the test suite. Consider auto-retrying or quarantining these jobs.
          </div>
        </div>

        {/* Sort controls + table */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-800">Flaky Test Leaderboard</h3>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">Sort by:</span>
              <button
                onClick={() => setSortBy("failure_count")}
                className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
                  sortBy === "failure_count"
                    ? "bg-purple-600 text-white border-purple-600"
                    : "text-slate-600 border-slate-200 hover:border-slate-300"
                }`}
              >
                Failure count
              </button>
              <button
                onClick={() => setSortBy("flaky_rate")}
                className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
                  sortBy === "flaky_rate"
                    ? "bg-purple-600 text-white border-purple-600"
                    : "text-slate-600 border-slate-200 hover:border-slate-300"
                }`}
              >
                Flaky rate
              </button>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {sorted.map((test, idx) => {
              const key = `${test.project_name}/${test.job_name}`;
              const isExpanded = expandedJob === key;
              const rateColor =
                test.flaky_rate >= 0.7
                  ? "text-red-600 bg-red-50"
                  : test.flaky_rate >= 0.4
                  ? "text-orange-600 bg-orange-50"
                  : "text-yellow-600 bg-yellow-50";

              return (
                <div key={key}>
                  <button
                    className="w-full text-left px-5 py-4 hover:bg-slate-50 transition-colors"
                    onClick={() => setExpandedJob(isExpanded ? null : key)}
                    aria-expanded={isExpanded}
                  >
                    <div className="flex items-center gap-4">
                      {/* Rank badge */}
                      <span className="w-7 h-7 rounded-full bg-slate-100 text-slate-500 text-xs font-bold flex items-center justify-center flex-shrink-0">
                        {idx + 1}
                      </span>

                      {/* Job info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold text-slate-800">{test.job_name}</span>
                          <span className="text-xs text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
                            {test.project_name}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 mt-0.5 text-xs text-slate-400">
                          <span className="flex items-center gap-1">
                            <Clock size={11} />
                            Last seen {formatDate(test.last_seen)}
                          </span>
                          <span>{test.affected_branches.length} branches affected</span>
                        </div>
                      </div>

                      {/* Stats */}
                      <div className="flex items-center gap-6 flex-shrink-0">
                        <div className="text-right">
                          <p className="text-lg font-bold text-slate-800 tabular-nums">{test.failure_count}</p>
                          <p className="text-xs text-slate-400">failures</p>
                        </div>
                        <div className="text-right">
                          <span className={`inline-block px-2 py-0.5 rounded-full text-sm font-bold tabular-nums ${rateColor}`}>
                            {Math.round(test.flaky_rate * 100)}%
                          </span>
                          <p className="text-xs text-slate-400 mt-0.5">flaky rate</p>
                        </div>
                        <div className="text-slate-300">
                          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </div>
                      </div>
                    </div>

                    {/* Mini rate bar */}
                    <div className="mt-3 ml-11">
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            test.flaky_rate >= 0.7
                              ? "bg-red-400"
                              : test.flaky_rate >= 0.4
                              ? "bg-orange-400"
                              : "bg-yellow-400"
                          }`}
                          style={{ width: `${test.flaky_rate * 100}%` }}
                        />
                      </div>
                    </div>
                  </button>

                  {/* Expanded details */}
                  {isExpanded && (
                    <div className="bg-slate-50 border-t border-slate-100 px-5 py-4 ml-11 space-y-3">
                      <div>
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
                          Affected Branches
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {test.affected_branches.map((branch) => (
                            <span
                              key={branch}
                              className="inline-flex items-center gap-1 text-xs font-mono bg-white border border-slate-200 text-slate-600 px-2 py-0.5 rounded"
                            >
                              <GitBranch size={10} />
                              {branch}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-start gap-4 flex-wrap">
                        <div className="bg-white border border-amber-200 rounded-lg px-3 py-2.5 flex items-start gap-2 text-xs text-amber-700">
                          <RotateCcw size={13} className="mt-0.5 flex-shrink-0" />
                          <span>
                            <span className="font-semibold">Recommended: </span>
                            Enable automatic retry (max 2 attempts) for this job, or move it to a quarantine stage to prevent it from blocking other developers.
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
