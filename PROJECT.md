# CI Classifier Dashboard

**Version:** 1.0  
**Stack:** Next.js 16, TypeScript, Tailwind CSS, Recharts, Lucide Icons  
**Font:** Inter (Google Fonts)

---

## What This Is

A dashboard that connects to your CI Classifier backend and shows every failed
CI job, classified by root cause, with actionable solutions and an AI agent
that can automatically fix developer errors.

The core problem it solves: developers waste 15-30 minutes per failed pipeline
reading raw logs to figure out if it is their fault or an infrastructure issue.
This dashboard does that classification instantly and surfaces exactly what to
do next.

---

## How It Works

### Data Flow

```
GitLab / CI Platform
        |
        | Webhook (pipeline failed)
        v
CI Classifier API (your backend)
  - Fetches job logs from GitLab API
  - Runs rule-based pre-filter
  - Falls back to Claude (LLM) for ambiguous cases
  - Stores classification in PostgreSQL
        |
        | REST API
        v
This Dashboard (Next.js frontend)
  - Fetches classified jobs
  - Displays failures with solutions
  - Triggers Kiro agent for auto-fix
```

### Demo vs Production Mode

| Mode | How to activate | Data source |
|---|---|---|
| Demo | Leave `NEXT_PUBLIC_API_BASE_URL` unset | Local mock data in `lib/mock-data.ts` |
| Production | Set `NEXT_PUBLIC_API_BASE_URL=https://your-api` | Live CI Classifier API |

Switch between them with one environment variable — no code changes needed.

---

## Pages

### 1. Pipeline Feed `/`

The main page. Shows every failed CI job as a card, fetched from the API.

**What you see:**

- Classification filter tabs at the top: All / Developer Error / Infrastructure /
  Upstream Dependency / Flaky Test / Configuration. Each tab shows a live count
  of how many jobs fall into that category.
- Each job card shows the job name, stage, category badge, AI/Rule label,
  one-line summary, confidence meter, file and line number if applicable, and a
  suggested action banner.
- Expanding a card reveals full details, the root cause error string, a
  step-by-step solution guide, and the raw log snippet.
- Developer Error cards have the Agent Fix section at the bottom.

**Classification filter tabs:**

Clicking a tab filters the list to only show jobs in that category. The count
on each tab updates live as data loads. Clicking the refresh icon re-fetches
from the API.

**Solution guide (Developer Error only):**

The dashboard matches the root cause string against known patterns and shows
numbered steps to fix it. For example, a `TS2307 Cannot find module` error
shows steps specific to fixing a missing TypeScript import. If no pattern
matches, it falls back to the AI-generated `suggested_action` from the
classifier.

**Agent Fix flow (Developer Error only):**

Appears at the bottom of expanded Developer Error cards. Three outcomes:

- User clicks **Yes, fix it** → confirmation screen showing job, file, and
  cause → user clicks **Confirm** → calls `POST /api/v1/agent/fix` → spinner
  → result card showing the agent's explanation and optional code patch.
- User clicks **No, I'll fix it manually** → the entire agent section
  disappears immediately.
- If the agent call fails → error card with a retry button.

In demo mode the agent simulates a response after ~1.8 seconds.

---

### 2. Trends `/trends`

Analytics page showing the distribution of failures across categories. Driven
entirely by category counts from the API — no time axis, no date-based charts.

**Charts:**

| Chart | What it shows |
|---|---|
| Horizontal bar chart | Total failures per category — immediately shows which type dominates |
| Developer vs Non-Developer donut | Two-slice chart: % caused by developer code vs infrastructure/upstream. The most actionable split for a team |
| Full category donut | Proportional breakdown across all 5 categories with mini progress bar legend |

**Table:**

Category breakdown table showing count, percentage share, a visual bar, and
the recommended action for each failure type.

**KPI cards:**

Total failures, developer error %, classify accuracy (from feedback), average
classify time.

---

### 3. My Pipelines `/my-pipelines`

Shows pipelines triggered by the current user (hardcoded to `vishaal.a` in
demo mode — replace with your auth session value).

Highlights pipelines where the user's own code caused a failure with a red
"Fix needed" badge. Pipelines where the failure was infrastructure or upstream
are shown in orange to indicate it is not the developer's fault.

---

### 4. Pipeline Detail `/pipelines/[id]`

Reached by clicking any pipeline link from the feed or My Pipelines.

Shows a header with pipeline metadata (branch, commit SHA, author, time),
job counts (total / failed / passed), a summary table of all failed jobs, and
then an expandable detail card for each failed job matching the feed page cards.

---

## Failure Categories

| Category | Meaning | Who acts |
|---|---|---|
| Developer Error | Code bug, compile failure, test assertion, lint violation | Developer fixes code |
| Infrastructure | Runner OOM, disk full, Docker daemon crash | Platform team / auto-retry |
| Upstream Dependency | NPM registry down, ECR timeout, image pull failed | Wait and retry |
| Flaky Test | Test fails intermittently without code change | Auto-retry or quarantine |
| Configuration | Wrong env var, missing secret, bad CI yaml | Developer or DevOps |

---

## Project Structure

```
ci-dashboard/
│
├── app/
│   ├── layout.tsx                  Root layout — loads Inter font, renders Sidebar
│   ├── globals.css                 Inter font import, Tailwind, scrollbar styles
│   ├── page.tsx                    Pipeline Feed (main page)
│   ├── trends/
│   │   └── page.tsx                Trends & Analytics
│   ├── my-pipelines/
│   │   └── page.tsx                My Pipelines
│   └── pipelines/
│       └── [id]/
│           └── page.tsx            Pipeline Detail
│
├── components/
│   ├── Sidebar.tsx                 Dark sidebar with nav links and active state
│   ├── Topbar.tsx                  Sticky page header with title and subtitle
│   ├── CategoryBadge.tsx           Coloured pill badge per failure category
│   ├── ConfidenceMeter.tsx         Progress bar showing AI confidence %
│   ├── StatCard.tsx                KPI card with icon, value, sub-text
│   └── FeedbackButtons.tsx         Thumbs up/down for classification feedback
│
├── lib/
│   ├── types.ts                    All TypeScript interfaces
│   ├── api.ts                      All API calls — falls back to mock when no URL set
│   ├── mock-data.ts                Local demo data matching real API shape
│   └── utils.ts                    Category labels, colours, time helpers
│
└── API_CONTRACT.md                 Full API spec for the backend team
```

---

## Key Files Explained

### `lib/api.ts`

Single file for all data fetching. Every function checks
`process.env.NEXT_PUBLIC_API_BASE_URL` first. If it is empty, it imports from
`mock-data.ts` and returns that. If it is set, it calls the real API.

Functions:
- `fetchFailedJobs()` — used by Pipeline Feed
- `fetchPipelines()` — used by My Pipelines
- `fetchPipelineClassifications(id)` — used by Pipeline Detail
- `fetchAnalytics()` — used by Trends (KPI cards + charts + table)
- `triggerAgentFix(req)` — used by Agent Fix button on Developer Error cards

### `lib/types.ts`

Defines all shared types: `Pipeline`, `JobClassification`, `FailureCategory`,
`AnalyticsSummary`, `AgentFixResponse`, etc. Every component and API function
references these — no `any` types anywhere.

### `lib/mock-data.ts`

Realistic demo data that mirrors exactly what the real API will return. When
your backend is ready, the dashboard switches over with zero code changes.

---

## Connecting to the Real API

1. Create a `.env.local` file in the project root:

```bash
NEXT_PUBLIC_API_BASE_URL=https://your-ci-classifier.internal
```

2. Restart the dev server:

```bash
npm run dev
```

That is the only change needed. See `API_CONTRACT.md` for the full endpoint
specification your backend team needs to implement.

---

## Running Locally

```bash
cd ci-dashboard
npm install
npm run dev
```

Open `http://localhost:3000`.

Build for production:

```bash
npm run build
npm start
```

---

## What the Backend Team Needs to Build

See `API_CONTRACT.md` for the full specification. Summary:

| Endpoint | Purpose |
|---|---|
| `GET /api/v1/jobs/failed` | All failed classified jobs — main feed |
| `GET /api/v1/pipelines` | Pipeline list per user — My Pipelines |
| `GET /api/v1/pipelines/:id/classifications` | All jobs in one pipeline — Detail page |
| `GET /api/v1/analytics/trends` | Category counts + accuracy — Trends page |
| `POST /api/v1/agent/fix` | Trigger Kiro ACP agent session — Agent Fix button |

The analytics endpoint only needs to return category counts and totals — no
time-series data is needed by the frontend.

---

## Agent Fix Integration

When a developer clicks "Yes, fix it" on a Developer Error card, the dashboard
calls `POST /api/v1/agent/fix` with the job context (name, file, line, root
cause, log snippet). The backend is expected to:

1. Start a Kiro ACP session
2. Pass the job context to the agent
3. The agent opens the relevant file, reads the error, applies the minimal fix
4. Return the explanation and optionally a unified diff patch

The fix is never pushed directly to main. It goes to a review branch. The
developer sees the explanation and patch in the dashboard and decides whether
to merge it.

If the developer clicks "No, I'll fix it manually", the agent section disappears
and nothing is called.
