import type { FailureCategory } from "./types";

// ─── Category display helpers ─────────────────────────────────────────────────

export const CATEGORY_LABELS: Record<FailureCategory | "mixed" | "clean", string> = {
  developer_error: "Developer Error",
  infrastructure: "Infrastructure",
  upstream_dependency: "Upstream Dependency",
  flaky_test: "Flaky Test",
  configuration: "Configuration",
  mixed: "Mixed",
  clean: "Clean",
};

export const CATEGORY_COLORS: Record<FailureCategory | "mixed" | "clean", string> = {
  developer_error: "bg-red-100 text-red-800 border-red-200",
  infrastructure: "bg-orange-100 text-orange-800 border-orange-200",
  upstream_dependency: "bg-yellow-100 text-yellow-800 border-yellow-200",
  flaky_test: "bg-purple-100 text-purple-800 border-purple-200",
  configuration: "bg-blue-100 text-blue-800 border-blue-200",
  mixed: "bg-gray-100 text-gray-700 border-gray-200",
  clean: "bg-green-100 text-green-800 border-green-200",
};

export const CATEGORY_DOT_COLORS: Record<FailureCategory | "mixed" | "clean", string> = {
  developer_error: "bg-red-500",
  infrastructure: "bg-orange-500",
  upstream_dependency: "bg-yellow-500",
  flaky_test: "bg-purple-500",
  configuration: "bg-blue-500",
  mixed: "bg-gray-400",
  clean: "bg-green-500",
};

// Colors used for recharts — richer, more enterprise palette
export const CHART_COLORS: Record<FailureCategory, string> = {
  developer_error:     "#f43f5e",   // rose-500 — bold, clearly urgent
  infrastructure:      "#f97316",   // orange-500
  upstream_dependency: "#f59e0b",   // amber-500
  flaky_test:          "#8b5cf6",   // violet-500
  configuration:       "#3b82f6",   // blue-500
};

// ─── Time helpers ─────────────────────────────────────────────────────────────

export function timeAgo(dateString: string): string {
  const now = new Date("2026-07-27T10:00:00Z");
  const then = new Date(dateString);
  const diffMs = now.getTime() - then.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  return `${diffDays}d ago`;
}

export function formatTime(dateString: string): string {
  return new Date(dateString).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// ─── Confidence helpers ───────────────────────────────────────────────────────

export function confidenceLabel(confidence: number): { label: string; color: string } {
  if (confidence >= 0.9) return { label: "Very certain", color: "text-green-600" };
  if (confidence >= 0.75) return { label: "Likely correct", color: "text-yellow-600" };
  if (confidence >= 0.5) return { label: "Uncertain", color: "text-orange-500" };
  return { label: "Low confidence", color: "text-red-500" };
}

// ─── Misc ─────────────────────────────────────────────────────────────────────

export function truncateSha(sha: string): string {
  return sha.slice(0, 8);
}

export function classNames(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}
