# Stepify  — Visual Learning Roadmap & Productivity Workspace

[![Live Demo](https://img.shields.io/badge/Live_Demo-stepify--seven.vercel.app-10B981?style=flat-square&logo=vercel&logoColor=white)](https://stepify-seven.vercel.app/)

![Next.js](https://img.shields.io/badge/Next.js-15.3-0A0A0A?style=flat-square&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.1-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![React Flow](https://img.shields.io/badge/React_Flow-12.6-FF0072?style=flat-square)
![Recharts](https://img.shields.io/badge/Recharts-2.15-10B981?style=flat-square)
![Zustand](https://img.shields.io/badge/Zustand-5.0-443E38?style=flat-square)

**Stepify** is a minimalist, high-craft visual learning roadmap, checklist, and productivity workspace built with Next.js App Router, TypeScript, and Tailwind CSS. Designed with a neutral monochrome aesthetic inspired by Vercel, Raycast, and Cron, it turns raw AI-generated study plans into interactive node graphs, structured phase checklists, and progress analytics—with zero backend required.

---

##  Key Features

### 1. Interactive Visual Roadmap (`@xyflow/react`)
- **3-Column Winding Snake Layout:** Automatically organizes tasks per phase into a compact 3-column winding grid (`left → right`, then `right → left`) separated by full-width collapsible **Phase Milestone** banners.
- **Live Path Progression:** Completed edges highlight along the path, while the first incomplete task is marked with a crisp **`NEXT`** indicator and auto-focused on load.
- **Smooth Canvas Navigation:** Standard mouse wheel scrolling pans smoothly (`panOnScroll`), `Ctrl + Scroll` / pinch zooms, plus a **Phase Quick-Jump bar**, **Next** focus button, **Fit View**, zoom controls, and a theme-aware **MiniMap** toggle.
- **Slide-Over Node Drawer:** Click any node to edit its title, phase, difficulty, estimated duration, study notes, clickable resource URL, spaced-repetition review interval, or launch Focus Mode.

### 2. Structured List View & Smart AI Importer
- **Collapsible Phase Accordions:** Track per-phase completion (`done/total`) with inline progress bars, quick-add bar (`Enter`) with difficulty & duration selectors, status/difficulty filters, instant search, inline editing, and drag-and-drop reordering.
- **Smart AI-Text-to-Roadmap Parser (`src/lib/parser.ts`):** Paste study plans copied from **ChatGPT, Gemini, Claude, or DeepSeek** directly into the **Import from AI** modal—no API key required. Automatically detects phase headers (`## `, `### `, `[Phase 1: ...]`, `Phase 1:`), strips markdown bullets/checkboxes/numbering/inline `[Phase ...]` prefixes, infers difficulty & duration tags (`[Easy]`, `(30m)`), and generates both the List View and React Flow graph.
- **Curated Starter Templates:** One-click import for 4 multi-phase roadmaps (*JavaScript 0 to 100*, *Modern HTML & CSS*, *React & Next.js Mastery*, and *Git & GitHub Essentials*), pre-seeded with *JavaScript 0 to 100* and 14-day sample activity on first load.

### 3. Analytics & Gamification (`recharts`)
- **KPI Overview:** Overall completion percentage, **Daily Learning Streak** (`🔥`), **XP & Level progression** (`Lv.1 Explorer` → `Lv.10 Architect` weighted by Easy/Medium/Hard completions + streak bonus), and **Estimated Completion Date** derived from your 14-day pace.
- **Interactive Charts:** 14-day Completion Trend (`AreaChart`), Phase Progress Breakdown (`BarChart`), Difficulty Distribution (`PieChart`), and a **12-week GitHub-style Activity Heatmap** with hover tooltips.

### 4. Focus Mode, Spaced Repetition & Command Palette
- **Floating Focus Mode (Pomodoro Timer):** Launchable from any task row, roadmap node, or detail drawer with `25:00` Focus / `05:00` Break modes, synthesized **Web Audio API** completion chime, optional browser notifications, and one-click **Mark Done**.
- **Spaced Repetition Review Queue:** Flag completed steps with `3d` or `7d` review intervals and track upcoming items in the sidebar's **Due for Review** queue.
- **Command Palette (`Ctrl + K` / `⌘ + K`):** Keyboard-first navigation to switch roadmaps, switch views (`Roadmap` / `List` / `Analytics`), change themes, open modals, or jump directly to any task.

### 5. Themes, Sharing, Portability & Bi-Directional Text
- **3 Monochrome Themes:** Switch anytime between **Obsidian** (default `#0A0A0A`), **Paper Light** (`#FAFAFA`), and **Graphite** (`#161618`).
- **Zero-Backend Sharing & Backups:** Generate compressed shareable URLs (`#import=...` via `CompressionStream`), copy checklists as **Markdown**, and export/import full **JSON** backups.
- **Bi-Directional (`dir="auto"`) Support:** Clean mixed-script rendering for English and RTL/Persian text across titles, node labels, notes, and inputs within an LTR shell.

---

## Tech Stack

- **Framework:** [Next.js 15](https://nextjs.org/) (App Router) & [React 19](https://react.dev/)
- **Language:** [TypeScript 5](https://www.typescriptlang.org/) (`strict: true`)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/) + CSS custom property themes
- **Node Canvas:** [`@xyflow/react`](https://reactflow.dev/)
- **Charts:** [`recharts`](https://recharts.org/)
- **State & Persistence:** [`zustand`](https://zustand.docs.pmnd.rs/) with `persist` middleware (`localStorage`)
- **Motion, Icons & Effects:** [`framer-motion`](https://www.framer.com/motion/), [`lucide-react`](https://lucide.dev/), [`canvas-confetti`](https://www.npmjs.com/package/canvas-confetti)
- **Typography:** `Plus Jakarta Sans` & `JetBrains Mono` via `next/font/google`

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

### Production Build & Type Check

```bash
npx tsc --noEmit
npm run build
npm run start
```

---

## AI Workflow & BYOK Configuration

Currently, Stepify runs **100% client-side** without requiring any API keys:
- Use **Import from AI** to paste study plans generated by **DeepSeek, OpenRouter, OpenAI (ChatGPT), Gemini, or Claude** and parse them locally via `src/lib/parser.ts`.

If you extend Stepify with a **BYOK (Bring Your Own Key)** AI assistant route (e.g., `/api/generate-roadmap` calling an OpenAI-compatible, DeepSeek, or OpenRouter endpoint), keep secrets out of git using `.env.local` (already ignored by `.gitignore`):

```env
# Optional environment variables for custom BYOK AI API routes
OPENAI_API_KEY=your_key_here
OPENAI_BASE_URL=https://api.deepseek.com/v1
```

---

## Project Structure

```text
src/
├── app/
│   ├── globals.css                # Monochrome theme tokens (Obsidian, Paper Light, Graphite) & React Flow styles
│   ├── layout.tsx                 # Root layout, Google Fonts (Plus Jakarta Sans & JetBrains Mono), metadata
│   └── page.tsx                   # Main entry page
├── components/
│   ├── ActivityHeatmap.tsx        # 12-week daily completion heatmap with hover tooltips
│   ├── AiImportModal.tsx          # Smart AI study-plan importer modal with live phase/task preview
│   ├── AnalyticsDashboard.tsx     # Recharts KPI cards, 14-day AreaChart, Phase BarChart & Difficulty Donut
│   ├── CategoryModal.tsx          # Create / edit roadmap modal with marker color selector
│   ├── CommandPalette.tsx         # Ctrl+K / Cmd+K keyboard command palette
│   ├── FocusWidget.tsx            # Floating Pomodoro timer with Web Audio API chime
│   ├── ListView.tsx               # Phase accordions, filters, inline edit, notes & drag-and-drop
│   ├── NodeDrawer.tsx             # Slide-over node detail, resource URL & spaced repetition drawer
│   ├── RoadmapCanvas.tsx          # @xyflow/react 3-column snake canvas, Phase Quick-Jump & MiniMap
│   ├── Sidebar.tsx                # Borderless roadmap navigation, Due for Review queue, themes & JSON backup
│   ├── StepifyApp.tsx             # Top-level shell, view switcher, URL hash share import & confetti
│   ├── TemplatesModal.tsx         # Starter roadmap templates browser
│   └── ToastContainer.tsx         # Animated toast notifications with Undo support
├── data/
│   └── templates.ts               # Curated multi-phase starter roadmaps & accent colors
├── lib/
│   ├── parser.ts                  # Phase-aware AI text parser & inline [Phase ...] migration helper
│   ├── roadmapLayout.ts           # 3-column winding snake layout generator for React Flow
│   ├── share.ts                   # Compressed #import= URL hash encoder/decoder & Markdown exporter
│   └── utils.ts                   # Date helpers, streak, XP/level & 14-day pace ETA calculations
├── store/
│   └── useStepifyStore.ts         # Zustand store with localStorage persistence & schema migration
└── types/
    └── stepify.ts                 # Strict TypeScript interfaces for tasks, roadmaps, themes & focus state
```

---

## Future Roadmap

- **Cloud Sync & Auth:** Plugging a Supabase persistence adapter behind `useStepifyStore` for multi-device sync.
- **Direct BYOK AI Generator:** In-app prompt-to-roadmap generation using user-supplied DeepSeek / OpenRouter / OpenAI keys.
- **Public Profiles & Roadmap Gallery:** Shareable read-only progress snapshots and community roadmap templates.

---

## Author

**Mohsen Akhondi** — [github.com/mohsen-ak404](https://github.com/mohsen-ak404)
