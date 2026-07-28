/**
 * API layer — fetches failed job classifications from the backend.
 *
 * Real mode:  set NEXT_PUBLIC_API_BASE_URL to your CI Classifier service.
 *             e.g. NEXT_PUBLIC_API_BASE_URL=https://ci-classifier.internal
 *
 * Dev/demo:   leave the env var unset → falls back to local mock data.
 *
 * Shape mirrors the contracts in the implementation plan (Section 4).
 */

import type {
  Pipeline,
  JobClassification,
  AnalyticsSummary,
  TrendDataPoint,
} from "./types";

const BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";

// ─── Generic fetch helper ─────────────────────────────────────────────────────

async function apiFetch<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}/api/v1${path}`, {
    headers: { "Content-Type": "application/json" },
    // Next.js: revalidate every 30s so the UI stays fresh
    next: { revalidate: 30 },
  });
  if (!res.ok) throw new Error(`API ${path} → ${res.status}`);
  return res.json() as Promise<T>;
}

// ─── Failed jobs flat list ────────────────────────────────────────────────────
// GET /api/v1/jobs/failed?project_id=&page=1&per_page=50
// Returns { data: JobClassification[] }
export async function fetchFailedJobs(projectId?: number): Promise<JobClassification[]> {
  if (!BASE) return (await import("./mock-data")).getAllFailedJobs();
  const qs = projectId ? `?project_id=${projectId}` : "";
  const json = await apiFetch<{ data: JobClassification[] }>(`/jobs/failed${qs}`);
  return json.data;
}

// ─── Pipelines list ───────────────────────────────────────────────────────────
// GET /api/v1/pipelines?project_id=&page=1&per_page=20
export async function fetchPipelines(projectId?: number): Promise<Pipeline[]> {
  if (!BASE) return (await import("./mock-data")).PIPELINES;
  const qs = projectId ? `?project_id=${projectId}&per_page=20` : "?per_page=20";
  const json = await apiFetch<{ data: Pipeline[] }>(`/pipelines${qs}`);
  return json.data;
}

// ─── Pipeline detail + job classifications ────────────────────────────────────
// GET /api/v1/pipelines/:id/classifications
export async function fetchPipelineClassifications(pipelineId: number): Promise<JobClassification[]> {
  if (!BASE) return (await import("./mock-data")).getClassificationsForPipeline(pipelineId);
  const json = await apiFetch<{ classifications: JobClassification[] }>(
    `/pipelines/${pipelineId}/classifications`
  );
  return json.classifications;
}

// ─── Analytics / Trends ───────────────────────────────────────────────────────
// GET /api/v1/analytics/trends?project_id=&period=30d
export async function fetchAnalytics(period = "30d"): Promise<AnalyticsSummary> {
  if (!BASE) return (await import("./mock-data")).ANALYTICS_SUMMARY;
  return apiFetch<AnalyticsSummary>(`/analytics/trends?period=${period}`);
}

// GET /api/v1/analytics/trend-series?period=30d
export async function fetchTrendSeries(): Promise<TrendDataPoint[]> {
  if (!BASE) return (await import("./mock-data")).TREND_DATA;
  const json = await apiFetch<{ data: TrendDataPoint[] }>("/analytics/trend-series");
  return json.data;
}

// ─── Agent fix ────────────────────────────────────────────────────────────────
// POST /api/v1/agent/fix  →  calls Kiro ACP worker with job context
export interface AgentFixRequest {
  job_name: string;
  project_name: string;
  branch: string;
  root_cause: string;
  relevant_file?: string | null;
  relevant_line?: number | null;
  log_snippet?: string;
  suggested_action: string;
}

export interface AgentFixResponse {
  session_id: string;
  status: "queued" | "running" | "done" | "error";
  message: string;
  patch?: string;       // unified diff if the agent produced a fix
  explanation?: string; // agent's explanation of what it did
}

export async function triggerAgentFix(req: AgentFixRequest): Promise<AgentFixResponse> {
  // In demo mode, simulate a response after a short delay
  if (!BASE) {
    await new Promise((r) => setTimeout(r, 1800));
    return {
      session_id: `demo-${Date.now()}`,
      status: "done",
      message: "Agent analysed the failure and produced a suggested fix.",
      explanation: `Analysed ${req.relevant_file ?? req.job_name}.\n\nRoot cause: ${req.root_cause}\n\nSuggested fix: ${req.suggested_action}\n\nThe agent would open the file, locate the error, apply the minimal change needed, and re-run the failing job to verify. In a live environment this triggers a Kiro ACP session that commits and pushes the fix to a new branch for review.`,
    };
  }
  const res = await fetch(`${BASE}/api/v1/agent/fix`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req),
  });
  if (!res.ok) throw new Error(`Agent fix failed: ${res.status}`);
  return res.json();
}
