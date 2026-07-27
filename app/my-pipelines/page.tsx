"use client";

import { useState } from "react";
import Link from "next/link";
import Topbar from "@/components/Topbar";
import CategoryBadge from "@/components/CategoryBadge";
import StatCard from "@/components/StatCard";
import { PIPELINES } from "@/lib/mock-data";
import { timeAgo, truncateSha, CATEGORY_LABELS, CATEGORY_DOT_COLORS } from "@/lib/utils";
import type { FailureCategory } from "@/lib/types";
import {
  GitBranch,
  Clock,
  Layers,
  ChevronRight,
  XCircle,
  CheckCircle2,
  AlertCircle,
  User,
} from "lucide-react";

// Simulated current user — in a real app this comes from auth context
const CURRENT_USER = "vishaal.a";

export default function MyPipelinesPage() {
  const [selectedUser, setSelectedUser] = useState(CURRENT_USER);

  const allUsers = Array.from(new Set(PIPELINES.map((p) => p.triggered_by)));
  const myPipelines = PIPELINES.filter((p) => p.triggered_by === selectedUser);

  const failedCount = myPipelines.filter((p) => p.failed_jobs > 0).length;
  const devErrorCount = myPipelines.filter(
    (p) => p.classification_summary.developer_error > 0
  ).length;
  const infraCount = myPipelines.filter(
    (p) =>
      p.classification_summary.infrastructure > 0 ||
      p.classification_summary.upstream_dependency > 0
  ).length;
  const cleanCount = myPipelines.filter((p) => p.failed_jobs === 0).length;

  return (
    <div className="flex flex-col flex-1">
      <Topbar
        title="My Pipelines"
        subtitle={`Viewing pipelines triggered by ${selectedUser}`}
      />

      <main className="flex-1 p-6 space-y-6">
        {/* User selector */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-sm">
            <User size={16} className="text-slate-400" />
            <span className="text-sm text-slate-500">Viewing as:</span>
            <select
              value={selectedUser}
              onChange={(e) => setSelectedUser(e.target.value)}
              className="text-sm font-semibold text-indigo-600 bg-transparent focus:outline-none cursor-pointer"
            >
              {allUsers.map((u) => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>
          </div>
          <span className="text-xs text-slate-400">
            {myPipelines.length} pipeline{myPipelines.length !== 1 ? "s" : ""} found
          </span>
        </div>

        {/* Stats for this user */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="My Pipelines"
            value={myPipelines.length}
            sub="in last 30 days"
            accent="border-indigo-500"
            icon={<Layers size={18} />}
          />
          <StatCard
            label="Failed Pipelines"
            value={failedCount}
            sub="at least one failed job"
            accent="border-red-500"
            icon={<XCircle size={18} />}
          />
          <StatCard
            label="My Code Issues"
            value={devErrorCount}
            sub="developer_error failures"
            accent="border-orange-500"
            icon={<AlertCircle size={18} />}
          />
          <StatCard
            label="Infra/Upstream"
            value={infraCount}
            sub="not your fault"
            accent="border-green-500"
            icon={<CheckCircle2 size={18} />}
          />
        </div>

        {/* Clean-run banner if no failures */}
        {failedCount === 0 && myPipelines.length > 0 && (
          <div className="bg-green-50 border border-green-200 rounded-xl px-5 py-4 flex items-center gap-3">
            <CheckCircle2 size={20} className="text-green-500 flex-shrink-0" />
            <div>
              <p className="text-sm font-semibold text-green-700">All clean!</p>
              <p className="text-xs text-green-600 mt-0.5">
                None of {selectedUser}'s pipelines have failures. Keep it up.
              </p>
            </div>
          </div>
        )}

        {/* Dev-error spotlight */}
        {devErrorCount > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-xl px-5 py-4">
            <p className="text-sm font-semibold text-red-700 mb-2">
              {devErrorCount} pipeline{devErrorCount > 1 ? "s" : ""} with code issues to fix
            </p>
            <p className="text-xs text-red-600">
              These failures were classified as <strong>developer_error</strong> — meaning your commit caused the build or test to fail. Click through to see the exact file and line.
            </p>
          </div>
        )}

        {/* Pipeline list */}
        <div className="space-y-3">
          {myPipelines.length === 0 && (
            <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-400 text-sm">
              No pipelines found for <span className="font-medium">{selectedUser}</span>.
            </div>
          )}
          {myPipelines.map((pipeline) => {
            const hasFailures = pipeline.failed_jobs > 0;
            const isMyFault = pipeline.classification_summary.developer_error > 0;

            return (
              <Link href={`/pipelines/${pipeline.id}`} key={pipeline.id}>
                <div
                  className={`bg-white rounded-xl border hover:shadow-sm transition-all cursor-pointer group ${
                    isMyFault
                      ? "border-red-200 hover:border-red-300"
                      : hasFailures
                      ? "border-orange-200 hover:border-orange-300"
                      : "border-slate-200 hover:border-indigo-300"
                  }`}
                >
                  <div className="p-4 flex items-start gap-4">
                    <div className="mt-0.5 flex-shrink-0">
                      {!hasFailures ? (
                        <CheckCircle2 size={20} className="text-green-500" />
                      ) : isMyFault ? (
                        <XCircle size={20} className="text-red-500" />
                      ) : (
                        <AlertCircle size={20} className="text-orange-400" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3 flex-wrap">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-semibold text-slate-800 group-hover:text-indigo-600 transition-colors">
                              {pipeline.project_name}
                            </span>
                            <code className="text-xs font-mono bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                              {truncateSha(pipeline.commit_sha)}
                            </code>
                            <CategoryBadge category={pipeline.overall_verdict} size="sm" />
                            {isMyFault && (
                              <span className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full">
                                Fix needed
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-slate-600 mt-0.5 truncate">{pipeline.commit_title}</p>
                        </div>
                        <ChevronRight size={16} className="text-slate-300 group-hover:text-indigo-400 transition-colors flex-shrink-0 mt-1" />
                      </div>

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
                      </div>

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
          })}
        </div>

        {/* Clean runs section */}
        {cleanCount > 0 && (
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <h3 className="text-sm font-semibold text-slate-700 mb-3">
              {cleanCount} Clean Run{cleanCount > 1 ? "s" : ""}
            </h3>
            <p className="text-xs text-slate-400">
              {cleanCount} of {selectedUser}'s pipelines passed all jobs with no failures.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
