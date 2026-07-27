"use client";

import { use } from "react";
import Link from "next/link";
import Topbar from "@/components/Topbar";
import CategoryBadge from "@/components/CategoryBadge";
import ConfidenceMeter from "@/components/ConfidenceMeter";
import FeedbackButtons from "@/components/FeedbackButtons";
import { getPipelineById, getClassificationsForPipeline } from "@/lib/mock-data";
import { timeAgo, truncateSha, CATEGORY_LABELS } from "@/lib/utils";
import type { JobClassification } from "@/lib/types";
import {
  ArrowLeft,
  GitBranch,
  Clock,
  GitCommit,
  User,
  FileCode,
  Terminal,
  Cpu,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Sparkles,
  Wrench,
} from "lucide-react";
import { useState } from "react";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function PipelineDetailPage({ params }: PageProps) {
  const { id } = use(params);
  const pipeline = getPipelineById(Number(id));
  const classifications = getClassificationsForPipeline(Number(id));

  if (!pipeline) {
    return (
      <div className="flex flex-col flex-1">
        <Topbar title="Pipeline not found" />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-slate-500 text-sm">Pipeline #{id} doesn't exist in this dataset.</p>
            <Link href="/" className="text-indigo-600 text-sm mt-2 inline-block hover:underline">
              ← Back to feed
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const noClassifications = classifications.length === 0;

  return (
    <div className="flex flex-col flex-1">
      <Topbar
        title={`${pipeline.project_name} #${pipeline.gitlab_pipeline_id}`}
        subtitle={pipeline.commit_title}
      />

      <main className="flex-1 p-6 space-y-6">
        {/* Back link */}
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-indigo-600 transition-colors"
        >
          <ArrowLeft size={14} />
          Back to Pipeline Feed
        </Link>

        {/* Pipeline header card */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base font-semibold text-slate-900">
                  {pipeline.project_name}
                </h2>
                <CategoryBadge category={pipeline.overall_verdict} />
              </div>

              <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500">
                <span className="flex items-center gap-1.5">
                  <GitBranch size={13} />
                  {pipeline.ref}
                </span>
                <span className="flex items-center gap-1.5">
                  <GitCommit size={13} />
                  <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">
                    {truncateSha(pipeline.commit_sha)}
                  </code>
                </span>
                <span className="flex items-center gap-1.5">
                  <User size={13} />
                  {pipeline.triggered_by}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock size={13} />
                  {timeAgo(pipeline.failed_at)}
                </span>
              </div>

              <p className="text-sm text-slate-600 italic">"{pipeline.commit_title}"</p>
            </div>

            <div className="flex gap-6 text-center">
              <div>
                <p className="text-2xl font-bold text-slate-900 tabular-nums">{pipeline.total_jobs}</p>
                <p className="text-xs text-slate-400 mt-0.5">Total jobs</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-red-500 tabular-nums">{pipeline.failed_jobs}</p>
                <p className="text-xs text-slate-400 mt-0.5">Failed</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-green-600 tabular-nums">
                  {pipeline.total_jobs - pipeline.failed_jobs}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">Passed</p>
              </div>
            </div>
          </div>
        </div>

        {/* Classification summary table */}
        {!noClassifications && (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-800">Job Classification Summary</h3>
              <span className="text-xs text-slate-400">{classifications.length} failed jobs</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 text-xs text-slate-500 uppercase tracking-wide">
                    <th className="text-left px-5 py-2.5 font-medium">Job</th>
                    <th className="text-left px-5 py-2.5 font-medium">Stage</th>
                    <th className="text-left px-5 py-2.5 font-medium">Category</th>
                    <th className="text-left px-5 py-2.5 font-medium">Confidence</th>
                    <th className="text-left px-5 py-2.5 font-medium">Action</th>
                    <th className="text-left px-5 py-2.5 font-medium">Method</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {classifications.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-3 font-medium text-slate-800">{c.job_name}</td>
                      <td className="px-5 py-3 text-slate-500">{c.stage}</td>
                      <td className="px-5 py-3">
                        <CategoryBadge category={c.category} size="sm" />
                      </td>
                      <td className="px-5 py-3">
                        <ConfidenceMeter confidence={c.confidence} showLabel={false} />
                      </td>
                      <td className="px-5 py-3">
                        <span className={`text-xs font-medium ${
                          c.actionable_by === "developer"
                            ? "text-red-600"
                            : c.actionable_by === "retry"
                            ? "text-green-600"
                            : "text-orange-600"
                        }`}>
                          {c.actionable_by === "developer"
                            ? "Fix code"
                            : c.actionable_by === "retry"
                            ? "Retry"
                            : "Platform team"}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <span className={`inline-flex items-center gap-1 text-xs ${
                          c.classification_method === "llm" ? "text-indigo-600" : "text-slate-500"
                        }`}>
                          {c.classification_method === "llm" ? (
                            <><Sparkles size={11} /> LLM</>
                          ) : (
                            <><Wrench size={11} /> Rule</>
                          )}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Per-job detail cards */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-slate-700">Detailed Classifications</h3>
          {noClassifications ? (
            <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-400 text-sm">
              No classification data available for this pipeline.
            </div>
          ) : (
            classifications.map((c) => <JobCard key={c.id} job={c} />)
          )}
        </div>
      </main>
    </div>
  );
}

function JobCard({ job }: { job: JobClassification }) {
  const [expanded, setExpanded] = useState(false);
  const [logOpen, setLogOpen] = useState(false);

  const actionColor =
    job.actionable_by === "developer"
      ? "bg-red-50 border-red-200 text-red-700"
      : job.actionable_by === "retry"
      ? "bg-green-50 border-green-200 text-green-700"
      : "bg-orange-50 border-orange-200 text-orange-700";

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      {/* Card header */}
      <div className="px-5 py-4 flex items-start gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-slate-800 text-sm">{job.job_name}</span>
            <span className="text-xs text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">{job.stage}</span>
            <CategoryBadge category={job.category} />
            {job.classification_method === "llm" && (
              <span className="inline-flex items-center gap-1 text-xs text-indigo-500 bg-indigo-50 border border-indigo-100 px-1.5 py-0.5 rounded-full">
                <Sparkles size={10} /> AI classified
              </span>
            )}
          </div>
          <p className="text-sm text-slate-600 mt-1">{job.summary}</p>

          <ConfidenceMeter confidence={job.confidence} showLabel className="mt-2" />
        </div>

        <button
          onClick={() => setExpanded(!expanded)}
          className="flex-shrink-0 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          aria-label={expanded ? "Collapse" : "Expand"}
        >
          {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      </div>

      {/* Suggested action banner */}
      <div className={`mx-5 mb-4 px-3 py-2 rounded-lg border text-xs font-medium flex items-start gap-2 ${actionColor}`}>
        <AlertTriangle size={13} className="mt-0.5 flex-shrink-0" />
        <span>{job.suggested_action}</span>
      </div>

      {/* Expanded details */}
      {expanded && (
        <div className="border-t border-slate-100 px-5 py-4 space-y-4">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Details</p>
            <p className="text-sm text-slate-700">{job.details}</p>
          </div>

          {job.root_cause && (
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Root Cause</p>
              <code className="text-xs font-mono bg-slate-900 text-green-400 px-3 py-2 rounded-lg block whitespace-pre-wrap break-all">
                {job.root_cause}
              </code>
            </div>
          )}

          {(job.relevant_file || job.relevant_line) && (
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Location</p>
              <span className="inline-flex items-center gap-1.5 text-xs font-mono bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg">
                <FileCode size={12} />
                {job.relevant_file}
                {job.relevant_line && `:${job.relevant_line}`}
              </span>
            </div>
          )}

          {job.log_snippet && (
            <div>
              <button
                onClick={() => setLogOpen(!logOpen)}
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wide hover:text-slate-700 transition-colors mb-1"
              >
                <Terminal size={12} />
                Log Snippet
                {logOpen ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
              </button>
              {logOpen && (
                <pre className="text-xs font-mono bg-slate-900 text-slate-200 px-3 py-3 rounded-lg overflow-x-auto whitespace-pre-wrap break-all">
                  {job.log_snippet}
                </pre>
              )}
            </div>
          )}

          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            <FeedbackButtons classificationId={job.id} />
            <div className="flex items-center gap-3 text-xs text-slate-400">
              {job.classification_method === "llm" && job.tokens_used && (
                <span className="flex items-center gap-1">
                  <Cpu size={11} /> {job.tokens_used} tokens
                </span>
              )}
              <span className="flex items-center gap-1">
                <ExternalLink size={11} />
                Job #{job.gitlab_job_id}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


