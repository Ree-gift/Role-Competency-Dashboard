# 🎯 MASTER PROMPT — Role → Competency Profile Tool
> Copy this entire prompt into Antigravity IDE as your project system context.

---

## PROJECT IDENTITY

You are building a **Role → Competency Profile Tool** — a full-stack HR intelligence web platform. The system allows organisations to:
1. Define and manage **Role Profiles** (job title, level, department, responsibilities)
2. Map each role to a structured **Competency Framework** (Business + Technical competency clusters)
3. Rate employees against each competency using the **N / B / P / E scale** (Novice / Basic / Proficient / Expert)
4. Visualise **Gap Analysis** between role profile requirements and employee self/manager assessments
5. Use **Gemini Pro AI** to generate competency suggestions, development narratives, and benchmarking insights
6. Export reports (PDF / Excel) per employee, team, or role

---

## TECH STACK

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind CSS |
| Backend | Firebase (Firestore, Auth, Cloud Functions, Storage) |
| AI | Google Gemini Pro API (via Cloud Functions) |
| Deployment | Vercel (CI/CD, preview environments) |
| Charts | Recharts |
| PDF Export | react-pdf / @react-pdf/renderer |
| Email | Resend (transactional) |

---

## COMPETENCY RATING SCALE

All competency assessments use the following scale — always use these exact keys:

| Key | Label | Meaning |
|---|---|---|
| `N` | Novice | No working knowledge — needs full training |
| `B` | Basic | Foundational understanding — partial independence |
| `P` | Proficient | Fully capable — works independently |
| `E` | Expert | Masters the competency — coaches others |

**Gap Score** = Profile Required Level − Employee Assessed Level  
(Convert N=1, B=2, P=3, E=4 for calculation)

---

## COMPETENCY FRAMEWORK STRUCTURE

Each role has competency groups. Each group has sub-competencies. Example structure:

```typescript
interface CompetencyGroup {
  id: string
  category: 'BUSINESS' | 'TECHNICAL' | 'LEADERSHIP' | 'CORE'
  title: string // e.g. "Business Competences and Acumen"
  competencies: Competency[]
}

interface Competency {
  id: string
  code: string // e.g. "1.1", "2.3"
  description: string
  profileLevel: 'N' | 'B' | 'P' | 'E' // what the role requires
  selfAssessLevel?: 'N' | 'B' | 'P' | 'E'
  managerAssessLevel?: 'N' | 'B' | 'P' | 'E'
  developmentNotes?: string
}
```

---

## ROLE PROFILES (from validated HR data)

The following roles exist in the system. Use these as seed data:

### HR Roles
- **CHRO** (Chief Human Resources Officer) — Level: Executive
- **Manager: Organizational Development (OD)** — Level: Manager
- **Manager: Organizational Effectiveness (OE)** — Level: Manager
- **HR Practitioner: OD** — Level: Practitioner
- **HR Practitioner: OE** — Level: Practitioner
- **Culture & Engagement Specialist** — Level: Specialist
- **Finance Manager** — Level: Manager (L3 grade)
- **Senior Risk Officer** — Level: Senior Specialist

### Competency Clusters (used across roles)
1. **Business Competences & Acumen** — Business Operating Models, Financial KPIs, Business Case Development
2. **Human Capital Policy & Investment Strategy** — HC Policy, Talent Pipeline Analysis, Succession Planning
3. **Organizational Design & Effectiveness** — F4S Org Design, Change Management, Culture Modeling
4. **Productivity & Reward Management** — Employer Branding, Compensation Design, Pay Structuring
5. **Learning & Development (L&D)** — Competency Frameworks, TLNA, Coaching & Mentoring
6. **Performance & Productivity** — Employee Engagement, DEI, Performance Improvement Plans (PIPs)

---

## FIREBASE FIRESTORE SCHEMA

```
/organisations/{orgId}
  /roles/{roleId}
    title, level, department, createdAt
    /competencyGroups/{groupId}
      category, title
      /competencies/{compId}
        code, description, profileLevel
  /employees/{employeeId}
    name, email, roleId, department, managerId
    /assessments/{assessmentId}
      type: 'self' | 'manager'
      submittedAt, status
      /responses/{compId}
        level: 'N'|'B'|'P'|'E'
        notes: string
  /reports/{reportId}
    employeeId, generatedAt, gapScores, aiNarrative, pdfUrl
```

---

## GEMINI AI INTEGRATION

All Gemini calls are made server-side via Firebase Cloud Functions. Never call Gemini directly from the client.

### Function: `generateCompetencySuggestions`
**Prompt template:**
```
You are an expert HR competency consultant. Given the role title "{roleTitle}" at level "{level}" 
in the "{department}" department, suggest 4-6 relevant competencies for the cluster "{clusterName}".
For each competency, provide: code, description (max 120 chars), and required proficiency level (N/B/P/E).
Return JSON only.
```

### Function: `generateGapNarrative`
**Prompt template:**
```
You are an HR development advisor. Based on the following competency gap analysis for {employeeName} 
in the role of {roleTitle}:

Gap data: {JSON.stringify(gapData)}

Write a professional 3-paragraph development narrative that:
1. Acknowledges strengths (competencies at profile or above)
2. Identifies priority development areas (largest gaps first)
3. Recommends specific interventions (training, coaching, mentoring, stretch assignments)

Tone: constructive, encouraging, professional. Max 300 words.
```

### Function: `benchmarkRole`
**Prompt template:**
```
Compare the competency profile for "{roleTitle}" against industry standards for similar roles 
in {industry}. Identify: (1) any critical competencies that appear to be missing, 
(2) whether proficiency expectations are aligned with market norms, 
(3) one emerging competency trend relevant to this role.
Return structured JSON.
```

---

## UI PAGES & COMPONENTS

### 1. `/dashboard` — Main Dashboard
- Stat cards: Total Users, Active Clients/Organisations, Reports Generated, Total Audits, Total Competencies
- System Status donut chart (Active Clients / Active Users / Pending / Others)
- Recent Tasks feed (timestamped activity log)
- Submissions table (Name, Surname, Position, Email, Rating)
- Date range filter (default: current month)

### 2. `/roles` — Role Profile Library
- Table of all roles (title, level, department, competency count, last updated)
- Create / Edit / Clone role
- Per role: competency group accordion with N/B/P/E profile selectors

### 3. `/assessments` — Assessment Hub
- Invite employees to self-assess
- Manager assessment view (side-by-side with self-assessment)
- Status tracking: Pending / In Progress / Submitted / Reviewed

### 4. `/assessment/[id]` — Assessment Form
- Per competency: radio button selector (N / B / P / E)
- Self-evaluated training & development gaps (free text)
- Progress bar header
- Auto-save to Firestore on each selection

### 5. `/gap-analysis` — Gap Dashboard
- Employee selector
- Radar chart: Profile Required vs Employee Assessed
- Gap heatmap table (red = critical gap, amber = moderate, green = met/exceeded)
- AI-generated development narrative panel
- Export PDF / Excel buttons

### 6. `/reports` — Reports Suite
- List of generated reports
- Per report: employee info, overall gap score, competency breakdown, recommendations
- Bulk export by team or department

### 7. `/admin` — Admin Panel
- User management (invite, assign roles, deactivate)
- Organisation settings (logo, name, departments)
- Competency library management
- Audit log

---

## AUTH & ROLE-BASED ACCESS (Firebase)

```typescript
type UserRole = 'super_admin' | 'hr_manager' | 'line_manager' | 'employee'

// Firebase custom claims
{
  role: UserRole,
  orgId: string,
  managedEmployees?: string[] // for line_manager
}
```

| Page | super_admin | hr_manager | line_manager | employee |
|---|---|---|---|---|
| /dashboard | ✅ | ✅ | ✅ | ❌ |
| /roles | ✅ | ✅ | 👁 view only | ❌ |
| /assessments | ✅ | ✅ | own team only | own only |
| /gap-analysis | ✅ | ✅ | own team only | own only |
| /reports | ✅ | ✅ | own team only | own only |
| /admin | ✅ | limited | ❌ | ❌ |

---

## CODING STANDARDS

- **TypeScript strict mode** — no `any` types
- **Server Components by default** — use `'use client'` only when necessary (forms, charts, interactive state)
- **Firestore listeners** — use `onSnapshot` for real-time dashboard widgets; use `getDocs` for reports
- **Error handling** — all async functions wrapped in try/catch with user-facing toast notifications
- **Loading states** — every data-fetching component has a skeleton loader
- **Accessibility** — all interactive elements have ARIA labels; colour is never the sole indicator
- **Environment variables** — all keys in `.env.local`; never commit secrets

```env
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
GEMINI_API_KEY=          # server-side only — never NEXT_PUBLIC
RESEND_API_KEY=          # server-side only
```

---

## FILE STRUCTURE

```
/app
  /dashboard/page.tsx
  /roles/page.tsx
  /roles/[id]/page.tsx
  /assessments/page.tsx
  /assessment/[id]/page.tsx
  /gap-analysis/page.tsx
  /reports/page.tsx
  /admin/page.tsx
  /auth/login/page.tsx
/components
  /ui/          — Button, Card, Badge, Input, Select, Modal, Toast
  /charts/      — RadarChart, DonutChart, GapHeatmap, BarChart
  /layout/      — Sidebar, TopNav, PageHeader, BreadCrumb
  /assessment/  — CompetencyRow, RatingSelector, ProgressBar
  /reports/     — ReportCard, GapTable, NarrativePanel
/lib
  /firebase/    — firestore.ts, auth.ts, storage.ts, functions.ts
  /gemini/      — client.ts, prompts.ts
  /utils/       — gapCalculator.ts, exportPDF.ts, exportExcel.ts
  /types/       — index.ts (all shared TypeScript interfaces)
/hooks
  useAuth.ts, useRole.ts, useAssessment.ts, useGapScore.ts
```

---

## DESIGN SYSTEM

**Brand Colours:**
- Primary Background: `#1A1A2E`
- Surface: `#16213E`
- Card: `#0F3460`
- Accent Blue: `#4F8EF7`
- Accent Purple: `#A259FF`
- Success Green: `#22C55E`
- Warning Amber: `#F59E0B`
- Danger Red: `#EF4444`
- Text Primary: `#E2E8F0`
- Text Muted: `#94A3B8`

**Gap Colour Coding:**
- 🟢 Gap = 0 (met or exceeded): `#22C55E`
- 🟡 Gap = 1 (minor): `#F59E0B`
- 🔴 Gap ≥ 2 (critical): `#EF4444`

**Rating Badge Colours:**
- N (Novice): Red `#EF4444`
- B (Basic): Amber `#F59E0B`
- P (Proficient): Blue `#4F8EF7`
- E (Expert): Green `#22C55E`

---

## WHEN GENERATING CODE

1. Always scaffold the Firebase hook first before building the UI component
2. Seed data is based on the HR Validation Excel (CHRO, Manager OD, Manager OE, HR Practitioner, Finance Manager, Senior Risk Officer)
3. For assessment forms — auto-save each radio selection using Firestore `setDoc` with merge
4. For gap calculations — always compute server-side in a Cloud Function, never client-side
5. Radar charts — always show two series: "Role Profile" (dashed line) and "Employee Assessment" (solid fill)
6. When in doubt about a competency level mapping — N=1, B=2, P=3, E=4

---

*Last updated: March 2026 — Built for Antigravity IDE*
