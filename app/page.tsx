"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Topbar from "@/components/Topbar";
import CategoryBadge from "@/components/CategoryBadge";
import ConfidenceMeter from "@/components/ConfidenceMeter";
import { fetchFailedJobs, triggerAgentFix } from "@/lib/api";
import type { AgentFixResponse } from "@/lib/api";
import { timeAgo, CATEGORY_LABELS, CHART_COLORS } from "@/lib/utils";
import type { JobClassification, FailureCategory } from "@/lib/types";
import {
  GitBranch,
  Clock,
  FileCode,
  Terminal,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Wrench,
  AlertTriangle,
  RefreshCw,
  Bot,
  CheckCircle2,
  XCircle,
  Loader2,
  ChevronRight,
  Info,
  Lightbulb,
} from "lucide-react";

// ─── Classification filter tabs ───────────────────────────────────────────────

type TabKey = "all" | FailureCategory;

const TABS: { key: TabKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "developer_error", label: "Developer Error" },
  { key: "infrastructure", label: "Infrastructure" },
  { key: "upstream_dependency", label: "Upstream Dependency" },
  { key: "flaky_test", label: "Flaky Test" },
  { key: "configuration", label: "Configuration" },
];

// ─── Solutions map for developer errors ──────────────────────────────────────
// Keyed by common root-cause patterns found in log snippets / root_cause fields
const SOLUTION_PATTERNS: { pattern: RegExp; solution: string; steps: string[] }[] = [
  {
    pattern: /cannot find module|module not found|TS2307/i,
    solution: "Missing module: add or fix the import",
    steps: [
      "Check if the imported file exists at the path specified",
      "Run `tsc --noEmit` locally to see all type errors at once",
      "If the module should exist, add it to the repo; if it's an alias, verify tsconfig paths",
      "Run `npm install` if it's a missing npm package",
    ],
  },
  {
    pattern: /test.*failed|assertion.*failed|expect.*received/i,
    solution: "Test assertion failure: logic mismatch",
    steps: [
      "Run the failing test locally: `npx jest <test-file> --verbose`",
      "Read the diff between expected and received values",
      "Check if recent code changes altered the output that the test asserts",
      "Update the test if the new behaviour is intentional, otherwise fix the code",
    ],
  },
  {
    pattern: /lint|eslint|prettier|stylelint/i,
    solution: "Lint violation: auto-fix then review",
    steps: [
      "Run `npm run lint --fix` (or `eslint --fix`) to auto-fix safe issues",
      "Review remaining warnings manually; they require judgement",
      "Commit the lint fixes separately from feature changes",
    ],
  },
  {
    pattern: /syntax.*error|unexpected.*token|SyntaxError/i,
    solution: "Syntax error: invalid code",
    steps: [
      "Open the file at the reported line number",
      "Look for unclosed brackets, missing commas, or invalid syntax",
      "Run your editor's format-on-save to catch obvious issues",
    ],
  },
  {
    pattern: /cannot find.*crate|error\[E/i,
    solution: "Rust compilation error",
    steps: [
      "Run `cargo build` locally and read the full error output",
      "Follow the compiler's suggestions — Rust errors are usually very specific",
      "Check `Cargo.toml` if it's a missing dependency",
    ],
  },
  {
    pattern: /compile|compilation|build.*error/i,
    solution: "Compilation failure — check error output",
    steps: [
      "Build locally with the same flags as CI",
      "Address the first error — subsequent errors are often cascading",
      "Check for environment differences (Node version, env vars) between local and CI",
    ],
  },
];

function getSolution(job: JobClassification): { solution: string; steps: string[] } | null {
  if (job.category !== "developer_error") return null;
  const haystack = `${job.root_cause ?? ""} ${job.summary} ${job.log_snippet ?? ""}`;
  for (const p of SOLUTION_PATTERNS) {
    if (p.pattern.test(haystack)) return { solution: p.solution, steps: p.steps };
  }
  // Generic fallback for any developer_error
  return {
    solution: "Review the error and apply the suggested fix",
    steps: [
      job.suggested_action,
      "Reproduce the failure locally before pushing",
      "Scope your fix to the minimum change needed",
    ],
  };
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function PipelineFeedPage() {
  const [activeTab, setActiveTab] = useState<TabKey>("all");
  const [jobs, setJobs] = useState<JobClassification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchFailedJobs();
      setJobs(data);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = activeTab === "all" ? jobs : jobs.filter((j) => j.category === activeTab);

  // Counts per tab for the badge
  const counts: Record<TabKey, number> = {
    all: jobs.length,
    developer_error: jobs.filter((j) => j.category === "developer_error").length,
    infrastructure: jobs.filter((j) => j.category === "infrastructure").length,
    upstream_dependency: jobs.filter((j) => j.category === "upstream_dependency").length,
    flaky_test: jobs.filter((j) => j.category === "flaky_test").length,
    configuration: jobs.filter((j) => j.category === "configuration").length,
  };

  return (
    <div className="flex flex-col flex-1">
      <Topbar
        title="Pipeline Feed"
        subtitle="All failed jobs — classified and ready to action"
      />

      <main className="flex-1 p-6 space-y-5">
        {/* Classification filter tabs */}
        <div className="flex items-center gap-1 flex-wrap bg-white border border-slate-200 rounded-xl p-1.5 w-fit">
          {TABS.map(({ key, label }) => {
            const active = activeTab === key;
            const count = counts[key];
            const dotColor = key !== "all" ? CHART_COLORS[key as FailureCategory] : undefined;
            return (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  active
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                }`}
              >
                {dotColor && (
                  <span
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ backgroundColor: active ? "rgba(255,255,255,0.7)" : dotColor }}
                  />
                )}
                {label}
                {count > 0 && (
                  <span
                    className={`text-xs px-1.5 py-0.5 rounded-full tabular-nums ${
                      active
                        ? "bg-indigo-500 text-white"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
          <button
            onClick={load}
            className="ml-2 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors"
            aria-label="Refresh"
          >
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
          </button>
        </div>

        {/* API source note */}
        {!process.env.NEXT_PUBLIC_API_BASE_URL && (
          <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 text-xs text-amber-700 w-fit">
            <Info size={12} className="flex-shrink-0" />
            Demo mode — data from local mock. Set <code className="font-mono bg-amber-100 px-1 rounded">NEXT_PUBLIC_API_BASE_URL</code> to connect to your CI Classifier API.
          </div>
        )}

        {/* Loading / error states */}
        {loading && (
          <div className="flex items-center gap-3 py-12 justify-center text-slate-400">
            <Loader2 size={20} className="animate-spin" />
            <span className="text-sm">Fetching failed jobs…</span>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700 flex items-start gap-2">
            <AlertTriangle size={16} className="mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-semibold">Failed to load jobs</p>
              <p className="text-xs mt-0.5 text-red-500">{error}</p>
            </div>
          </div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-8 text-center">
            <CheckCircle2 size={28} className="mx-auto text-green-500 mb-2" />
            <p className="text-sm font-semibold text-green-700">No failed jobs</p>
            <p className="text-xs text-green-600 mt-1">
              {activeTab === "all" ? "All jobs are passing." : `No ${CATEGORY_LABELS[activeTab as FailureCategory]} failures found.`}
            </p>
          </div>
        )}

        {!loading && !error && filtered.length > 0 && (
          <div className="space-y-3">
            {filtered.map((job) => (
              <JobFailureCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

// ─── Individual failed job card ───────────────────────────────────────────────

function JobFailureCard({ job }: { job: JobClassification }) {
  const [expanded, setExpanded] = useState(false);
  const [logOpen, setLogOpen] = useState(false);
  const solution = getSolution(job);

  return (
    <div className={`bg-white rounded-xl border transition-all ${
      job.category === "developer_error"
        ? "border-red-200 hover:border-red-300"
        : job.category === "infrastructure"
        ? "border-orange-200 hover:border-orange-300"
        : job.category === "upstream_dependency"
        ? "border-yellow-200 hover:border-yellow-300"
        : job.category === "flaky_test"
        ? "border-purple-200 hover:border-purple-300"
        : "border-blue-200 hover:border-blue-300"
    }`}>
      {/* ── Header row ── */}
      <div className="p-4 flex items-start gap-3">
        <div className="flex-1 min-w-0">
          {/* Title + badges */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-slate-800 text-sm">{job.job_name}</span>
            <span className="text-xs bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded">{job.stage}</span>
            <CategoryBadge category={job.category} size="sm" />
            <span className={`inline-flex items-center gap-1 text-xs ${
              job.classification_method === "llm" ? "text-indigo-500" : "text-slate-400"
            }`}>
              {job.classification_method === "llm"
                ? <><Sparkles size={10} /> AI</>
                : <><Wrench size={10} /> Rule</>}
            </span>
          </div>

          {/* Summary */}
          <p className="text-sm text-slate-600 mt-1">{job.summary}</p>

          {/* Meta */}
          <div className="flex items-center gap-4 mt-1.5 text-xs text-slate-400 flex-wrap">
            {job.relevant_file && (
              <span className="flex items-center gap-1">
                <FileCode size={11} />
                <code className="font-mono">{job.relevant_file}{job.relevant_line ? `:${job.relevant_line}` : ""}</code>
              </span>
            )}
            <span className="flex items-center gap-1">
              <Clock size={11} />
              {timeAgo(job.classified_at)}
            </span>
            {job.pipeline_id && (
              <Link
                href={`/pipelines/${job.pipeline_id}`}
                className="flex items-center gap-0.5 text-indigo-500 hover:text-indigo-700 transition-colors"
                onClick={(e) => e.stopPropagation()}
              >
                Pipeline #{job.pipeline_id} <ChevronRight size={10} />
              </Link>
            )}
          </div>

          <ConfidenceMeter confidence={job.confidence} showLabel={false} className="mt-2" />
        </div>

        <button
          onClick={() => setExpanded(!expanded)}
          className="flex-shrink-0 mt-0.5 p-1.5 rounded-lg text-slate-300 hover:text-slate-600 hover:bg-slate-50 transition-colors"
          aria-label={expanded ? "Collapse" : "Expand details"}
        >
          {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </button>
      </div>

      {/* ── Suggested action banner (always visible) ── */}
      <div className={`mx-4 mb-4 px-3 py-2 rounded-lg border text-xs flex items-start gap-2 ${
        job.actionable_by === "developer"
          ? "bg-red-50 border-red-200 text-red-700"
          : job.actionable_by === "retry"
          ? "bg-green-50 border-green-200 text-green-700"
          : "bg-orange-50 border-orange-200 text-orange-700"
      }`}>
        <AlertTriangle size={12} className="mt-0.5 flex-shrink-0" />
        <span className="font-medium">{job.suggested_action}</span>
      </div>

      {/* ── Expanded section ── */}
      {expanded && (
        <div className="border-t border-slate-100 px-4 py-4 space-y-4">
          {/* Details */}
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Details</p>
            <p className="text-sm text-slate-700">{job.details}</p>
          </div>

          {/* Root cause */}
          {job.root_cause && (
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Root Cause</p>
              <code className="block text-xs font-mono bg-slate-900 text-green-400 px-3 py-2.5 rounded-lg whitespace-pre-wrap break-all">
                {job.root_cause}
              </code>
            </div>
          )}

          {/* Solution steps — only for developer errors */}
          {solution && (
            <div className="bg-indigo-50 border border-indigo-200 rounded-xl px-4 py-3">
              <p className="text-xs font-semibold text-indigo-700 flex items-center gap-1.5 mb-2">
                <Lightbulb size={13} />
                Suggested Solution: {solution.solution}
              </p>
              <ol className="space-y-1">
                {solution.steps.map((step, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-indigo-700">
                    <span className="w-4 h-4 rounded-full bg-indigo-200 text-indigo-700 font-bold text-[10px] flex items-center justify-center flex-shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Log snippet */}
          {job.log_snippet && (
            <div>
              <button
                onClick={() => setLogOpen(!logOpen)}
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wide hover:text-slate-700 transition-colors mb-1"
              >
                <Terminal size={12} />
                Log Snippet
                {logOpen ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
              </button>
              {logOpen && (
                <pre className="text-xs font-mono bg-slate-900 text-slate-200 px-3 py-3 rounded-lg overflow-x-auto whitespace-pre-wrap break-all leading-relaxed">
                  {job.log_snippet}
                </pre>
              )}
            </div>
          )}

          {/* Agent fix — only for developer errors */}
          {job.category === "developer_error" && (
            <AgentFixSection job={job} />
          )}
        </div>
      )}
    </div>
  );
}

// ─── Agent fix section ────────────────────────────────────────────────────────

type AgentState =
  | { phase: "idle" }
  | { phase: "dismissed" }
  | { phase: "asking" }
  | { phase: "running" }
  | { phase: "done"; result: AgentFixResponse }
  | { phase: "error"; message: string };

function AgentFixSection({ job }: { job: JobClassification }) {
  const [state, setState] = useState<AgentState>({ phase: "idle" });

  const handleYes = async () => {
    setState({ phase: "running" });
    try {
      const result = await triggerAgentFix({
        job_name: job.job_name,
        project_name: String(job.pipeline_id ?? "unknown"),
        branch: "unknown",          // enriched from context in a real integration
        root_cause: job.root_cause ?? job.summary,
        relevant_file: job.relevant_file,
        relevant_line: job.relevant_line,
        log_snippet: job.log_snippet,
        suggested_action: job.suggested_action,
      });
      setState({ phase: "done", result });
    } catch (e) {
      setState({ phase: "error", message: String(e) });
    }
  };

  if (state.phase === "dismissed") return null;

  if (state.phase === "idle") {
    return (
      <div className="border-t border-slate-100 pt-4">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2 flex items-center gap-1.5">
          <Bot size={13} className="text-indigo-500" />
          Fix with Agent?
        </p>
        <p className="text-xs text-slate-500 mb-3">
          The Kiro agent can analyse this failure, open the relevant file, and apply a fix — all in a sandboxed session. Want to try?
        </p>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setState({ phase: "asking" })}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors shadow-sm"
          >
            <Bot size={13} />
            Yes, fix it
          </button>
          <button
            onClick={() => setState({ phase: "dismissed" })}
            className="px-4 py-1.5 rounded-lg border border-slate-200 text-slate-500 text-xs font-medium hover:bg-slate-50 transition-colors"
          >
            No, I'll fix it manually
          </button>
        </div>
      </div>
    );
  }

  if (state.phase === "asking") {
    return (
      <div className="border-t border-slate-100 pt-4">
        <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 space-y-3">
          <p className="text-sm font-semibold text-indigo-800 flex items-center gap-2">
            <Bot size={16} className="text-indigo-600" />
            Confirm agent fix
          </p>
          <p className="text-xs text-indigo-700">
            The agent will be given access to the repository, run the failing job in context, and attempt a minimal code fix. It will <strong>not</strong> push to main — changes go to a review branch.
          </p>
          <div className="bg-white border border-indigo-200 rounded-lg px-3 py-2 text-xs font-mono text-slate-700 space-y-0.5">
            <p><span className="text-slate-400">job:</span> {job.job_name}</p>
            <p><span className="text-slate-400">file:</span> {job.relevant_file ?? "—"}{job.relevant_line ? `:${job.relevant_line}` : ""}</p>
            <p><span className="text-slate-400">cause:</span> {job.root_cause ?? job.summary}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleYes}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors"
            >
              <Bot size={13} />
              Confirm — run agent
            </button>
            <button
              onClick={() => setState({ phase: "idle" })}
              className="px-4 py-1.5 rounded-lg border border-slate-200 text-slate-500 text-xs font-medium hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (state.phase === "running") {
    return (
      <div className="border-t border-slate-100 pt-4">
        <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 flex items-center gap-3">
          <Loader2 size={18} className="text-indigo-500 animate-spin flex-shrink-0" />
          <div>
            <p className="text-sm font-semibold text-indigo-800">Agent is working…</p>
            <p className="text-xs text-indigo-600 mt-0.5">Analysing log, opening file, attempting fix. This takes ~15–30s.</p>
          </div>
        </div>
      </div>
    );
  }

  if (state.phase === "done") {
    const { result } = state;
    return (
      <div className="border-t border-slate-100 pt-4">
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 space-y-3">
          <p className="text-sm font-semibold text-green-800 flex items-center gap-2">
            <CheckCircle2 size={16} className="text-green-600" />
            Agent completed — {result.status}
          </p>
          {result.explanation && (
            <p className="text-xs text-green-800 whitespace-pre-wrap leading-relaxed">
              {result.explanation}
            </p>
          )}
          {result.patch && (
            <div>
              <p className="text-xs font-semibold text-green-700 mb-1">Proposed patch:</p>
              <pre className="text-xs font-mono bg-slate-900 text-green-300 px-3 py-2.5 rounded-lg overflow-x-auto whitespace-pre-wrap">
                {result.patch}
              </pre>
            </div>
          )}
          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={() => setState({ phase: "idle" })}
              className="px-3 py-1 rounded-lg border border-green-300 text-green-700 text-xs font-medium hover:bg-green-100 transition-colors"
            >
              Run again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (state.phase === "error") {
    return (
      <div className="border-t border-slate-100 pt-4">
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-2">
          <XCircle size={15} className="text-red-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-red-700">Agent failed</p>
            <p className="text-xs text-red-500 mt-0.5">{state.message}</p>
            <button
              onClick={() => setState({ phase: "idle" })}
              className="mt-2 px-3 py-1 rounded-lg border border-red-200 text-red-600 text-xs font-medium hover:bg-red-50 transition-colors"
            >
              Try again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
