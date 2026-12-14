# Stepify — Visual Learning Roadmap & Productivity Platform

[![Live Demo](https://img.shields.io/badge/Live_Demo-stepify--seven.vercel.app-10B981?style=flat-square&logo=vercel&logoColor=white)](https://stepify-seven.vercel.app/)

![Next.js](https://img.shields.io/badge/Next.js-15.3-0A0A0A?style=flat-square&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.1-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Dexie](https://img.shields.io/badge/Dexie.js-IndexedDB-10B981?style=flat-square)
![Zustand](https://img.shields.io/badge/Zustand-5.0-443E38?style=flat-square)

**Stepify v2** is an offline-first, visual AI learning platform built with Next.js App Router, TypeScript, and IndexedDB (Dexie). Designed around a minimalist monochrome aesthetic (**Obsidian**, **Paper Light**, and **Graphite**) with full **bi-directional (`dir="auto"`)** support for English and RTL/Persian study content, Stepify turns goals and study plans into dependency-aware roadmaps, SM-2 review queues, daily study schedules, quizzes, and real learning analytics.

---

## Key Features (v2)

- **Visual Roadmap Canvas & Node Workspace (`@xyflow/react`):** Interactive 3-column winding snake layout grouped by collapsible phase milestones, live path progression, `NEXT` focus targeting, prerequisite task locking, inline subtasks, categorized learning resources, study notes, and `50`-step Undo/Redo history (`zundo` via `Ctrl+Z` / `Ctrl+Shift+Z`).
- **BYOK AI Engine (`/api/ai`):** Secure server-side OpenAI-compatible proxy supporting **OpenRouter**, **DeepSeek**, **Groq**, **Gemini**, and **Custom** endpoints, with reasoning-model token handling, `json_object` mode fallback, and strict Zod output validation. User API keys remain strictly client-side in `localStorage`.
- **AI Roadmap Generator & Knowledge Quizzes:** Generate multi-phase roadmaps (with prerequisites, subtasks, difficulty, and estimated minutes) in **English** or **Persian (فارسی)**, paste raw AI text via `src/lib/parser.ts`, or launch per-step interactive quizzes (`mcq`, `true_false`, `code_output`) with instant explanations and IndexedDB attempt history.
- **SM-2 Spaced Repetition (`src/lib/sm2.ts`):** Pure SM-2 scheduling engine powering a distraction-free active-recall review session modal (`Again` / `Hard` / `Good` / `Easy` with keyboard shortcuts `Space` and `1`–`4`) and a live sidebar **Due for Review** queue.
- **Daily & Weekly Learning Planner (`src/lib/planner.ts`):** Deterministic schedule generator prioritizing due SM-2 reviews and unlocked high-priority tasks within a configurable daily study budget (`30m`–`180m`), complete with Today & 7-Day Week views and a Pomodoro **Focus Mode** timer (`25m` / `5m` + Web Audio chime) that persists `StudySession` records directly to IndexedDB.
- **Multi-Format Import & Export (`src/lib/importExport.ts`):** Drag-and-drop Zod-validated importer (`.json`, `.md`, `.csv`, `.xlsx`) with CSV template download and live preview, plus exports to **JSON** (v2 backup), **Markdown** checklists, **CSV** (UTF-8 BOM for Excel/Persian), and printable **PDF** study sheets.
- **Real Dexie Analytics (`src/lib/analytics.ts`):** Scoped **Active Roadmap** / **All Roadmaps** dashboard featuring 4 KPI cards (Completion, Quiz Mastery, Focus Time, SM-2 Retention), a pure monochrome **14-Day Study Activity** bar chart, recent quizzes, `needs_review` jump list, estimated-vs-actual breakdown table, and a 12-week activity heatmap.
- **Command Palette & URL Sharing:** `Ctrl+K` / `⌘+K` quick switcher, curated starter templates, and compressed `#import=...` URL sharing.

---

## Tech Stack

- **Framework:** [Next.js 15](https://nextjs.org/) (App Router) & [React 19](https://react.dev/)
- **Language:** [TypeScript 5](https://www.typescriptlang.org/) (`strict: true`)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/) + CSS variable themes
- **State & Persistence:** [Zustand](https://zustand.docs.pmnd.rs/) + [Zundo](https://github.com/charkour/zundo) + [Dexie.js](https://dexie.org/) (IndexedDB with automatic `localStorage` migration)
- **Validation:** [Zod](https://zod.dev/)
- **Roadmap Canvas & Dates:** [`@xyflow/react`](https://reactflow.dev/), [`date-fns`](https://date-fns.org/)
- **Import & Export:** [PapaParse](https://www.papaparse.com/), [SheetJS (`xlsx`)](https://sheetjs.com/), [jsPDF](https://parall.ax/products/jspdf)
- **UI & Fonts:** [`framer-motion`](https://www.framer.com/motion/), [`lucide-react`](https://lucide.dev/), [`canvas-confetti`](https://www.npmjs.com/package/canvas-confetti), `Plus Jakarta Sans` & `JetBrains Mono`

---

## Getting Started

```bash
# 1. Clone the repository
git clone https://github.com/mohsen-ak404/stepify.git
cd stepify

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Optional Server Environment Variables

Stepify works offline without keys, and users can enter their own key inside **AI Settings** (stored only in browser `localStorage`). To provide an optional server-side fallback for `/api/ai`, create `.env.local` (ignored by `.gitignore`):

```env
OPENAI_API_KEY=your_api_key_here
OPENAI_BASE_URL=https://openrouter.ai/api/v1
OPENAI_MODEL=openrouter/free
```

### Type Check & Production Build

```bash
npx tsc --noEmit
npm run build
npm run start
```

---

## Project Structure

```text
src/
├── app/
│   ├── api/ai/route.ts            # OpenAI-compatible AI proxy (test, generate-roadmap, generate-quiz)
│   ├── globals.css                # Monochrome theme tokens (Obsidian, Paper Light, Graphite) & canvas styles
│   ├── layout.tsx                 # Root layout, Google Fonts & metadata
│   └── page.tsx                   # Entry page
├── components/
│   ├── ActivityHeatmap.tsx        # 12-week completion heatmap
│   ├── AiImportModal.tsx          # AI prompt-to-roadmap generator & raw text parser modal
│   ├── AiSettingsModal.tsx        # BYOK provider presets & connection tester
│   ├── AnalyticsDashboard.tsx     # Scoped KPIs, 14-day study bar chart, quizzes & breakdown tables
│   ├── CategoryModal.tsx          # Roadmap create / edit modal
│   ├── CommandPalette.tsx         # Ctrl+K / Cmd+K quick navigation
│   ├── DailyPlannerView.tsx       # Today & 7-day learning planner UI
│   ├── FocusWidget.tsx            # Floating Pomodoro timer wired to Dexie studySessions
│   ├── ImportExportModal.tsx      # Drag-and-drop JSON/MD/CSV/XLSX importer & multi-format exporter
│   ├── ListView.tsx               # Phase accordions, filters, inline edit & drag-and-drop
│   ├── NodeDrawer.tsx             # Slide-over task editor (status, prerequisites, subtasks, resources, quiz, SM-2)
│   ├── QuizModal.tsx              # Interactive AI quiz runner & Dexie history persistence
│   ├── ReviewSessionModal.tsx     # Active-recall SM-2 flashcard review modal
│   ├── RoadmapCanvas.tsx          # @xyflow/react winding canvas, Phase Quick-Jump, MiniMap & lock badges
│   ├── Sidebar.tsx                # Navigation, Daily Planner tab, SM-2 review queue & workspace backup
│   ├── StepifyApp.tsx             # App shell, view switcher, Undo/Redo shortcuts & share hash importer
│   ├── TemplatesModal.tsx         # Curated multi-phase starter templates
│   └── ToastContainer.tsx         # Toast notifications with Undo support
├── data/
│   └── templates.ts               # Starter roadmaps & accent palette
├── lib/
│   ├── aiConfig.ts                # Client-side localStorage BYOK configuration helpers
│   ├── analytics.ts               # Pure analytics aggregations (quizzes, study time, SM-2 health, breakdowns)
│   ├── db.ts                      # Dexie IndexedDB database & Zustand StateStorage adapter
│   ├── importExport.ts            # Zod-validated JSON/MD/CSV/XLSX parsers & JSON/MD/CSV/PDF exporters
│   ├── parser.ts                  # Smart AI-text-to-roadmap parser & legacy phase migration
│   ├── planner.ts                 # Deterministic 7-day schedule generator & date helpers
│   ├── roadmapLayout.ts           # 3-column winding snake React Flow layout builder
│   ├── schemas.ts                 # Zod v2 schemas & import validator
│   ├── share.ts                   # Compressed #import= URL hash encoder/decoder
│   ├── sm2.ts                     # Pure SM-2 spaced repetition algorithm
│   └── utils.ts                   # Date, streak, XP/level & ETA utilities
├── store/
│   └── useStepifyStore.ts         # Zustand store with Dexie persistence & Zundo Undo/Redo
└── types/
    └── stepify.ts                 # TypeScript types inferred from Zod schemas & core interfaces
```

---

## Author

**Mohsen Akhondi** — [github.com/mohsen-ak404](https://github.com/mohsen-ak404)
