# CI Classifier Dashboard — API Contract

**Version:** 1.0  
**Last updated:** July 2026  
**Prepared by:** Dashboard Frontend Team  
**For:** Backend / CI Classifier API Team

---

## Overview

This document defines every API endpoint the CI Classifier Dashboard frontend
consumes. The backend team must implement all endpoints listed here so that the
dashboard works correctly in production.

The dashboard connects to the API using the environment variable:

```
NEXT_PUBLIC_API_BASE_URL=https://<your-ci-classifier-host>
```

When this variable is not set the dashboard falls back to local mock data
(demo mode). Once it is set, every fetch goes to the real API.

---

## General Rules

| Rule | Detail |
|---|---|
| Base path | All endpoints are prefixed with `/api/v1` |
| Auth header | `Authorization: Bearer <token>` required on all endpoints |
| Content type | All requests and responses use `Content-Type: application/json` |
| Timestamps | All date/time fields must be **ISO 8601 UTC** e.g. `2026-07-27T09:30:00Z` |
| Nullables | Fields marked **nullable** must be present in the response but may be `null` |
| Empty lists | Return `[]` not `null` for empty arrays |
| HTTP errors | See the [Error Format](#error-format) section at the bottom |

---

## Endpoints

### 1. Failed Jobs Feed

**`GET /api/v1/jobs/failed`**

Returns a flat list of all failed CI jobs across pipelines, each with its AI
classification. This powers the main **Pipeline Feed** page including the
classification filter tabs (All / Developer Error / Infrastructure / etc.).

#### Query Parameters

| Parameter | Type | Required | Description |
|---|---|---|---|
| `project_id` | integer | No | Filter by a specific project |
| `category` | string | No | One of the five categories — filters to that tab |
| `page` | integer | No | Page number, default `1` |
| `per_page` | integer | No | Results per page, default `50`, max `200` |

#### Response — `200 OK`

```json
{
  "data": [
    {
      "id": 42,
      "pipeline_id": 1,
      "gitlab_job_id": 90001,
      "job_name": "build",
      "stage": "build",
      "category": "developer_error",
      "confidence": 0.96,
      "summary": "TypeScript compilation error: missing import in src/auth.ts",
      "details": "Module '@/utils/hash' not found. The import was added in this commit but the file does not exist in the repository.",
      "root_cause": "error TS2307: Cannot find module '@/utils/hash' or its corresponding type declarations.",
      "relevant_file": "src/auth.ts",
      "relevant_line": 42,
      "actionable_by": "developer",
      "suggested_action": "Add the missing module src/utils/hash.ts or fix the import path to point to an existing utility.",
      "classification_method": "llm",
      "llm_model": "claude-sonnet-4",
      "tokens_used": 1240,
      "classified_at": "2026-07-27T09:31:02Z",
      "log_snippet": "error TS2307: Cannot find module '@/utils/hash'\nsrc/auth.ts:42:18 - error TS2307"
    }
  ],
  "pagination": {
    "page": 1,
    "per_page": 50,
    "total": 142
  }
}
```

#### Field Reference

| Field | Type | Nullable | Description |
|---|---|---|---|
| `id` | integer | No | Internal classification ID |
| `pipeline_id` | integer | No | Dashboard pipeline ID (used for the detail page link) |
| `gitlab_job_id` | integer | No | The GitLab job ID |
| `job_name` | string | No | Name of the job e.g. `build`, `unit-tests` |
| `stage` | string | No | CI stage e.g. `build`, `test`, `deploy` |
| `category` | string | No | See **Category Values** below |
| `confidence` | float | No | `0.0` – `1.0` |
| `summary` | string | No | One sentence describing the root cause |
| `details` | string | No | 2–3 sentences with more context |
| `root_cause` | string | Yes | Exact error string extracted from the log |
| `relevant_file` | string | Yes | File path where the error occurred |
| `relevant_line` | integer | Yes | Line number within that file |
| `actionable_by` | string | No | See **Actionable By Values** below |
| `suggested_action` | string | No | Plain-English fix recommendation |
| `classification_method` | string | No | `llm` or `rule_based` |
| `llm_model` | string | Yes | Model name, only present when method is `llm` |
| `tokens_used` | integer | Yes | Token count, only present when method is `llm` |
| `classified_at` | string | No | ISO 8601 UTC timestamp |
| `log_snippet` | string | Yes | Relevant lines from the job log, max ~500 chars |

---

### 2. Pipeline List

**`GET /api/v1/pipelines`**

Returns a list of pipelines with their classification summary. Powers the
**My Pipelines** page.

#### Query Parameters

| Parameter | Type | Required | Description |
|---|---|---|---|
| `project_id` | integer | No | Filter by project |
| `triggered_by` | string | No | Filter by username e.g. `vishaal.a` |
| `status` | string | No | `pending`, `processing`, `completed`, `failed` |
| `page` | integer | No | Default `1` |
| `per_page` | integer | No | Default `20` |

#### Response — `200 OK`

```json
{
  "data": [
    {
      "id": 1,
      "gitlab_pipeline_id": 170930,
      "project_id": 3,
      "project_name": "ae",
      "ref": "feature/auth-refactor",
      "commit_sha": "abc123de",
      "commit_title": "refactor: extract auth utilities into shared module",
      "triggered_by": "vishaal.a",
      "failed_at": "2026-07-27T09:30:00Z",
      "total_jobs": 8,
      "failed_jobs": 3,
      "classification_summary": {
        "developer_error": 1,
        "infrastructure": 1,
        "upstream_dependency": 1,
        "flaky_test": 0,
        "configuration": 0
      },
      "overall_verdict": "mixed",
      "processing_status": "completed"
    }
  ],
  "pagination": {
    "page": 1,
    "per_page": 20,
    "total": 45
  }
}
```

#### Field Reference

| Field | Type | Nullable | Description |
|---|---|---|---|
| `id` | integer | No | Dashboard-internal pipeline ID |
| `gitlab_pipeline_id` | integer | No | GitLab pipeline ID |
| `project_id` | integer | No | Project ID |
| `project_name` | string | No | Human-readable project name |
| `ref` | string | No | Branch or tag name |
| `commit_sha` | string | No | Full 40-char commit SHA |
| `commit_title` | string | No | First line of the commit message |
| `triggered_by` | string | No | GitLab username of the person who triggered the pipeline |
| `failed_at` | string | No | ISO 8601 UTC timestamp of the failure |
| `total_jobs` | integer | No | Total number of jobs in the pipeline |
| `failed_jobs` | integer | No | Number of failed jobs |
| `classification_summary` | object | No | Count of failures per category — all 5 keys always present |
| `overall_verdict` | string | No | See **Verdict Values** below |
| `processing_status` | string | No | See **Processing Status Values** below |

---

### 3. Pipeline Detail

**`GET /api/v1/pipelines/:pipeline_id/classifications`**

Returns full pipeline metadata plus detailed classification for every failed
job. Powers the **Pipeline Detail** page.

#### Path Parameters

| Parameter | Type | Required | Description |
|---|---|---|---|
| `pipeline_id` | integer | Yes | Dashboard pipeline ID |

#### Response — `200 OK`

```json
{
  "pipeline": {
    "id": 1,
    "gitlab_pipeline_id": 170930,
    "project_name": "ae",
    "ref": "feature/auth-refactor",
    "commit_sha": "abc123de",
    "commit_title": "refactor: extract auth utilities into shared module",
    "triggered_by": "vishaal.a",
    "failed_at": "2026-07-27T09:30:00Z",
    "total_jobs": 8,
    "failed_jobs": 3,
    "overall_verdict": "mixed",
    "processing_status": "completed"
  },
  "classifications": [
    {
      "id": 42,
      "pipeline_id": 1,
      "gitlab_job_id": 90001,
      "job_name": "build",
      "stage": "build",
      "category": "developer_error",
      "confidence": 0.96,
      "summary": "TypeScript compilation error: missing import in src/auth.ts",
      "details": "Module '@/utils/hash' not found. The import was added in this commit but the file does not exist.",
      "root_cause": "error TS2307: Cannot find module '@/utils/hash'",
      "relevant_file": "src/auth.ts",
      "relevant_line": 42,
      "actionable_by": "developer",
      "suggested_action": "Add the missing module or fix the import path.",
      "classification_method": "llm",
      "llm_model": "claude-sonnet-4",
      "tokens_used": 1240,
      "classified_at": "2026-07-27T09:31:02Z",
      "log_snippet": "error TS2307: Cannot find module '@/utils/hash'\nsrc/auth.ts:42:18"
    },
    {
      "id": 43,
      "pipeline_id": 1,
      "gitlab_job_id": 90002,
      "job_name": "integration-tests",
      "stage": "test",
      "category": "infrastructure",
      "confidence": 0.98,
      "summary": "Runner killed by OOM — job exceeded 4 GB memory limit",
      "details": "The integration test suite was terminated by the Linux OOM killer.",
      "root_cause": "Killed: oom-kill event(s) in system compaction. Process killed",
      "relevant_file": null,
      "relevant_line": null,
      "actionable_by": "platform_team",
      "suggested_action": "Retry on a larger runner or split the test suite.",
      "classification_method": "rule_based",
      "llm_model": null,
      "tokens_used": null,
      "classified_at": "2026-07-27T09:31:05Z",
      "log_snippet": "FATAL: Process killed by OOM killer\noom-kill event(s) in system compaction"
    }
  ]
}
```

---

### 4. Analytics Summary

**`GET /api/v1/analytics/trends`**

Returns the aggregate KPI summary for the Trends page. Powers the **4 stat
cards**, the **donut chart**, and the **category breakdown table**.

#### Query Parameters

| Parameter | Type | Required | Description |
|---|---|---|---|
| `period` | string | No | `7d`, `30d`, `90d` — default `30d` |
| `project_id` | integer | No | Filter by project |

#### Response — `200 OK`

```json
{
  "period": "30d",
  "total_failures": 324,
  "by_category": {
    "developer_error":     { "count": 156, "percentage": 48.1 },
    "infrastructure":      { "count": 89,  "percentage": 27.5 },
    "upstream_dependency": { "count": 42,  "percentage": 13.0 },
    "flaky_test":          { "count": 28,  "percentage": 8.6  },
    "configuration":       { "count": 9,   "percentage": 2.8  }
  },
  "top_flaky_jobs": [],
  "mean_time_to_classify_seconds": 12.4,
  "accuracy_rate": 0.91
}
```

#### Field Reference

| Field | Type | Nullable | Description |
|---|---|---|---|
| `period` | string | No | Echo back the requested period |
| `total_failures` | integer | No | Total failed jobs in the period |
| `by_category` | object | No | All 5 category keys always present, even if count is `0` |
| `by_category[x].count` | integer | No | Absolute count for that category |
| `by_category[x].percentage` | float | No | Share of total — all 5 percentages must sum to `100` (±0.1 rounding) |
| `top_flaky_jobs` | array | No | Reserved — return `[]` for now |
| `mean_time_to_classify_seconds` | float | No | Median time from pipeline failure to classification complete |
| `accuracy_rate` | float | No | `0.0` – `1.0`, derived from developer feedback (thumbs up/down) |

#### Backend SQL (reference)

```sql
SELECT
  category,
  COUNT(*)                                                        AS count,
  ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 1)             AS percentage
FROM job_classifications
WHERE classified_at >= NOW() - INTERVAL '30 days'
GROUP BY category;
```

---

### 5. Trend Time Series

**`GET /api/v1/analytics/trend-series`**

Returns time-bucketed counts per category. Powers the **stacked bar chart**
and the **line chart** on the Trends page.

#### Query Parameters

| Parameter | Type | Required | Description |
|---|---|---|---|
| `period` | string | No | `7d`, `30d`, `90d` — default `30d` |
| `project_id` | integer | No | Filter by project |

#### Response — `200 OK`

```json
{
  "data": [
    {
      "date": "Jul 01",
      "developer_error": 12,
      "infrastructure": 8,
      "upstream_dependency": 4,
      "flaky_test": 3,
      "configuration": 1
    },
    {
      "date": "Jul 03",
      "developer_error": 18,
      "infrastructure": 5,
      "upstream_dependency": 6,
      "flaky_test": 4,
      "configuration": 2
    },
    {
      "date": "Jul 05",
      "developer_error": 9,
      "infrastructure": 11,
      "upstream_dependency": 3,
      "flaky_test": 2,
      "configuration": 0
    }
  ]
}
```

#### Field Reference

| Field | Type | Nullable | Description |
|---|---|---|---|
| `date` | string | No | Human-readable X-axis label e.g. `"Jul 01"`. Used directly by the chart — keep it short |
| `developer_error` | integer | No | Count for that date bucket |
| `infrastructure` | integer | No | Count for that date bucket |
| `upstream_dependency` | integer | No | Count for that date bucket |
| `flaky_test` | integer | No | Count for that date bucket |
| `configuration` | integer | No | Count for that date bucket |

**Bucketing rules:**
- For `7d` period → daily buckets → 7 data points
- For `30d` period → every 2 days → ~14 data points
- For `90d` period → weekly buckets → ~13 data points
- Minimum 7 data points for any period so the charts render meaningfully
- All 5 category keys must be present per data point even if the value is `0`

#### Backend SQL (reference)

```sql
SELECT
  TO_CHAR(DATE_TRUNC('day', classified_at), 'Mon DD') AS date,
  category,
  COUNT(*)                                             AS count
FROM job_classifications
WHERE classified_at >= NOW() - INTERVAL '30 days'
GROUP BY 1, 2
ORDER BY DATE_TRUNC('day', classified_at);
```

---

### 6. Agent Fix

**`POST /api/v1/agent/fix`**

Triggered when a developer clicks **"Yes, fix it"** on a `developer_error` job
card. The backend starts a Kiro ACP agent session, passes in the job context,
and returns the result.

#### Request Body

```json
{
  "job_name": "build",
  "project_name": "ae",
  "branch": "feature/auth-refactor",
  "root_cause": "error TS2307: Cannot find module '@/utils/hash'",
  "relevant_file": "src/auth.ts",
  "relevant_line": 42,
  "log_snippet": "error TS2307: Cannot find module '@/utils/hash'\nsrc/auth.ts:42:18",
  "suggested_action": "Add the missing module or fix the import path."
}
```

#### Request Field Reference

| Field | Type | Required | Description |
|---|---|---|---|
| `job_name` | string | Yes | Name of the failed job |
| `project_name` | string | Yes | Project the job belongs to |
| `branch` | string | Yes | Branch the pipeline ran on |
| `root_cause` | string | Yes | Error string from the classification |
| `relevant_file` | string | No | File path where the error occurred |
| `relevant_line` | integer | No | Line number within that file |
| `log_snippet` | string | No | Relevant portion of the job log |
| `suggested_action` | string | Yes | The AI-generated fix recommendation |

#### Response — `200 OK`

```json
{
  "session_id": "acp-session-abc123",
  "status": "done",
  "message": "Agent analysed the failure and produced a suggested fix.",
  "explanation": "Opened src/auth.ts, found the missing import on line 42. Created src/utils/hash.ts with the required export. Changes pushed to branch fix/build-missing-hash for review.",
  "patch": "--- a/src/auth.ts\n+++ b/src/auth.ts\n@@ -40,1 +40,1 @@\n-import { hash } from '@/utils/hash';\n+import { hash } from '@/utils/crypto';"
}
```

#### Response Field Reference

| Field | Type | Nullable | Description |
|---|---|---|---|
| `session_id` | string | No | Unique ID for this agent session |
| `status` | string | No | `queued`, `running`, `done`, or `error` |
| `message` | string | No | Short one-line status message |
| `explanation` | string | No | Plain-English description of what the agent did |
| `patch` | string | Yes | Unified diff of the proposed code change — omit if no file was changed |

**Timeout behaviour:**
- The endpoint should respond within **30 seconds**
- If the agent is still running after 30s, return `status: "running"` immediately
- The frontend can then poll `GET /api/v1/agent/sessions/:session_id` for the result

#### Session Polling (optional)

**`GET /api/v1/agent/sessions/:session_id`**

```json
{
  "session_id": "acp-session-abc123",
  "status": "done",
  "message": "Fix complete.",
  "explanation": "...",
  "patch": "..."
}
```

---

## Shared Value Enumerations

### Category Values

Used in `category` field across all endpoints.

| Value | Meaning | Who fixes it |
|---|---|---|
| `developer_error` | Code bug, compile failure, test assertion failure, lint violation | Developer |
| `infrastructure` | Runner OOM, disk full, Docker daemon crash, network timeout on runner | Platform team |
| `upstream_dependency` | Package registry down, base image pull failed, external API unreachable | Wait and retry |
| `flaky_test` | Test fails intermittently without code changes | Auto-retry or quarantine |
| `configuration` | Wrong env vars, missing CI secret, incorrect CI yaml | Developer or DevOps |

### Actionable By Values

| Value | Meaning |
|---|---|
| `developer` | The developer who pushed this commit needs to fix it |
| `platform_team` | Infrastructure issue — platform team should investigate |
| `retry` | Transient external issue — safe to retry the pipeline |

### Verdict Values (pipeline level)

| Value | Meaning |
|---|---|
| `developer_error` | All failed jobs caused by developer code |
| `infrastructure` | All failed jobs caused by infrastructure |
| `upstream_dependency` | All failed jobs caused by external dependencies |
| `flaky_test` | All failed jobs are flaky tests |
| `configuration` | All failed jobs are configuration issues |
| `mixed` | Failed jobs span more than one category |
| `clean` | No failed jobs — pipeline passed |

### Processing Status Values

| Value | Meaning |
|---|---|
| `pending` | Pipeline received, not yet classified |
| `processing` | Classification in progress |
| `completed` | All failed jobs classified |
| `failed` | Classification process itself errored |

---

## Error Format

All errors follow this structure:

```json
{
  "error": "pipeline_not_found",
  "message": "Pipeline 9999 does not exist or has not been processed yet.",
  "status": 404
}
```

| HTTP Status | When to use |
|---|---|
| `400 Bad Request` | Invalid query parameter or malformed request body |
| `401 Unauthorized` | Missing or invalid `Authorization` header |
| `404 Not Found` | Resource does not exist |
| `422 Unprocessable Entity` | Request body is valid JSON but fails validation |
| `500 Internal Server Error` | Unexpected server-side failure |

---

## Quick Reference — What Powers What

| Dashboard page | Endpoint(s) called |
|---|---|
| Pipeline Feed (main page) | `GET /jobs/failed` |
| Pipeline Feed — agent fix button | `POST /agent/fix` |
| Pipeline Detail | `GET /pipelines/:id/classifications` |
| My Pipelines | `GET /pipelines?triggered_by=<user>` |
| Trends — KPI cards + donut + table | `GET /analytics/trends` |
| Trends — bar chart + line chart | `GET /analytics/trend-series` |

---

## Environment Setup

```bash
# .env.local (frontend)
NEXT_PUBLIC_API_BASE_URL=https://your-ci-classifier.internal
```

When this variable is not set the dashboard runs in **demo mode** using
hardcoded mock data — useful for local UI development without a running backend.
