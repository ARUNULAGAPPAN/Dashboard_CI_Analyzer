// ─── Core domain types ────────────────────────────────────────────────────────

export type FailureCategory =
  | "developer_error"
  | "infrastructure"
  | "upstream_dependency"
  | "flaky_test"
  | "configuration";

export type ProcessingStatus = "pending" | "processing" | "completed" | "failed";

export type ActionableBy = "developer" | "platform_team" | "retry";

export type ClassificationMethod = "rule_based" | "llm";

export interface Project {
  id: number;
  gitlab_project_id: number;
  name: string;
  namespace: string;
  default_branch: string;
  enabled: boolean;
}

export interface ClassificationSummary {
  developer_error: number;
  infrastructure: number;
  upstream_dependency: number;
  flaky_test: number;
  configuration: number;
}

export interface Pipeline {
  id: number;
  gitlab_pipeline_id: number;
  project_id: number;
  project_name: string;
  ref: string;
  commit_sha: string;
  commit_title: string;
  triggered_by: string;
  failed_at: string;
  total_jobs: number;
  failed_jobs: number;
  classification_summary: ClassificationSummary;
  overall_verdict: "developer_error" | "infrastructure" | "upstream_dependency" | "flaky_test" | "configuration" | "mixed" | "clean";
  processing_status: ProcessingStatus;
}

export interface JobClassification {
  id: number;
  pipeline_id: number;
  gitlab_job_id: number;
  job_name: string;
  stage: string;
  category: FailureCategory;
  confidence: number;
  summary: string;
  details: string;
  root_cause: string;
  relevant_file: string | null;
  relevant_line: number | null;
  actionable_by: ActionableBy;
  suggested_action: string;
  classification_method: ClassificationMethod;
  llm_model?: string;
  tokens_used?: number;
  classified_at: string;
  log_snippet?: string;
}

export interface FlakyTest {
  job_name: string;
  project_name: string;
  failure_count: number;
  flaky_rate: number;
  last_seen: string;
  affected_branches: string[];
}

export interface TrendDataPoint {
  date: string;
  developer_error: number;
  infrastructure: number;
  upstream_dependency: number;
  flaky_test: number;
  configuration: number;
}

export interface AnalyticsSummary {
  period: string;
  total_failures: number;
  by_category: Record<FailureCategory, { count: number; percentage: number }>;
  top_flaky_jobs: FlakyTest[];
  mean_time_to_classify_seconds: number;
  accuracy_rate: number;
}

export interface Feedback {
  classification_id: number;
  is_correct: boolean;
  corrected_category?: FailureCategory;
  comment?: string;
}
