# Kaizen Portal 2.0

Enterprise Innovation and Productivity Platform — UI modernization demo built from `KAiZEN_REQUIREMENT.md`.

## Design

**Hybrid A+B+C**

- **A — Azure Portal shell:** collapsible left nav, top command bar, breadcrumbs, role-based menus
- **B — Fabric command center:** dashboard hero (Innovation Index, productivity, KPIs), insight cards
- **C — Workbench drawer:** row click on My/All Kaizens opens a right-side quick-view drawer; full page at `/kaizens/:id`

Professional Microsoft-style palette (no AI/chat, neon, or gamification styling).

## Features

| Area | Functionality |
|------|----------------|
| Dashboard | Role-aware overview, KPIs, trending, impact, reminders, activity |
| My Kaizens | Personal KPIs, tabs, table actions (view / edit draft / clone / export) |
| All Kaizens | Filters, sort, pagination, column toggle, saved views, export, bulk approve |
| Submit | Productivity formula live calc, citation picker, drafts |
| Trending | Weighted score (citations / views / adoption / comments) |
| Detail | Full structured view, comments, audit, approve/reject |
| Analytics | Chart.js trends, teams, status, impact, HOS, ranked lists |
| Teams | Team cards + member Innovation Index drill-down |
| Users | Admin CRUD, roles, activate, contribution panel, audit |
| Settings | Demo user + role switcher for RBAC preview |

## Stack

- Vite + React 19 + React Router 7
- Chart.js / react-chartjs-2
- Local mock data + `localStorage` persistence

## Live demo

**GitHub Pages:** https://mvinodk2082-glitch.github.io/KAIZEN/

## Run

```bash
npm install
npm run dev
```

Open the URL printed by Vite (default `http://localhost:5173/KAIZEN/`).

```bash
npm run build   # production build → dist/ (base /KAIZEN/ for GitHub Pages)
npm run preview # preview production build
npm run zip     # build + write release/*.zip (source + dist)
```

For a root-path local build (no `/KAIZEN/` prefix):

```bash
VITE_BASE=/ npm run build
```

## Demo tips

1. Start as **Vinod Kumar** (Employee) on Dashboard — complete the **layout tour** on first visit.
2. Use **Help & training** for end-user, IT, and compliance guidance (adoption risk mitigations).
3. Open **Settings** → switch role to **Administrator** or **Team Focal** for User Management and approve actions.
4. Click any row in **All Kaizens** for the slide-over drawer; use **Open full page** for the complete detail view.
5. **Submit Kaizen** with productivity fields and related Kaizens to see citation counts update.

## Adoption / prediction report

See `docs/FUTURE_PREDICTION_AND_ADOPTION_RESPONSE.md` for stakeholder risk analysis, upgrade readiness scores, and how the pilot UI addresses the study.

```bash
npm test                 # formula / scoring unit tests
VITE_DEMO_MODE=false npm run build   # hide demo user/role switchers
```

## Formulas

- **Annual hours:** `minutes × frequencyPerYear × users / 60`
- **Trending score:** `0.4·citations + 0.25·views + 0.2·adoption + 0.15·comments` (max-normalized)
- **Innovation Index:** equal weight approved / productivity / citations / adoption (peer-normalized)
