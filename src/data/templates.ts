import type { RoadmapTemplate } from '@/types/stepify';

export const ACCENT_COLORS = [
  { id: 'indigo', label: 'Indigo', hex: '#6366F1' },
  { id: 'cyan', label: 'Cyan', hex: '#06B6D4' },
  { id: 'violet', label: 'Violet', hex: '#8B5CF6' },
  { id: 'emerald', label: 'Emerald', hex: '#10B981' },
  { id: 'amber', label: 'Amber', hex: '#F59E0B' },
  { id: 'rose', label: 'Rose', hex: '#F43F5E' },
] as const;

export const STARTER_TEMPLATES: RoadmapTemplate[] = [
  {
    id: 'tpl_js_0_100',
    name: 'JavaScript 0 to 100',
    color: '#6366F1',
    description:
      'Complete modern JavaScript path from scope & closures to the event loop, Fetch API, and modular architecture.',
    tasks: [
      {
        title: 'Variables, Lexical Scope & Hoisting',
        phase: 'Phase 1: Core Language',
        difficulty: 'easy',
        estimatedMinutes: 25,
        note: 'Contrast var, let, and const; understand the temporal dead zone.',
        url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Grammar_and_types',
      },
      {
        title: 'Functions, Closures & "this" Binding',
        phase: 'Phase 1: Core Language',
        difficulty: 'medium',
        estimatedMinutes: 40,
        note: 'Practice call/apply/bind and how closures retain outer lexical scope.',
        url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures',
      },
      {
        title: 'Arrays, Objects & Higher-Order Methods',
        phase: 'Phase 1: Core Language',
        difficulty: 'easy',
        estimatedMinutes: 30,
        note: 'Master map, filter, reduce, and immutable object spreads.',
      },
      {
        title: 'DOM Traversal & Event Delegation',
        phase: 'Phase 2: Browser & Async',
        difficulty: 'medium',
        estimatedMinutes: 35,
        note: 'Use event bubbling with closest() to handle dynamic UI lists.',
        url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Events',
      },
      {
        title: 'Event Loop, Microtasks & Promises',
        phase: 'Phase 2: Browser & Async',
        difficulty: 'hard',
        estimatedMinutes: 50,
        note: 'Trace call stack vs microtask queue vs macrotask queue execution order.',
      },
      {
        title: 'Async/Await & Fetch API Error Handling',
        phase: 'Phase 2: Browser & Async',
        difficulty: 'medium',
        estimatedMinutes: 35,
        note: 'Always validate response.ok and handle AbortController timeouts.',
        url: 'https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch',
      },
      {
        title: 'ES6+ Modules, Destructuring & Spread',
        phase: 'Phase 3: Production Patterns',
        difficulty: 'easy',
        estimatedMinutes: 25,
        note: 'Organize domain logic cleanly using named exports and barrel boundaries.',
      },
      {
        title: 'LocalStorage, JSON & Schema Migrations',
        phase: 'Phase 3: Production Patterns',
        difficulty: 'medium',
        estimatedMinutes: 35,
        note: 'Design resilient client persistence with defensive parsing.',
      },
      {
        title: 'Performance Profiling & Memory Leaks',
        phase: 'Phase 3: Production Patterns',
        difficulty: 'hard',
        estimatedMinutes: 45,
        note: 'Inspect detached DOM nodes and long tasks in DevTools.',
      },
    ],
  },
  {
    id: 'tpl_modern_html_css',
    name: 'Modern HTML & CSS',
    color: '#06B6D4',
    description:
      'Semantic landmarks, accessibility, Flexbox & CSS Grid mastery, container queries, and 60fps micro-interactions.',
    tasks: [
      {
        title: 'Semantic Landmarks & Document Structure',
        phase: 'Phase 1: Semantic Markup',
        difficulty: 'easy',
        estimatedMinutes: 25,
        note: 'Use main, nav, header, section, article, and aside properly.',
        url: 'https://developer.mozilla.org/en-US/docs/Glossary/Semantics',
      },
      {
        title: 'Accessible Forms, Labels & ARIA States',
        phase: 'Phase 1: Semantic Markup',
        difficulty: 'medium',
        estimatedMinutes: 35,
        note: 'Ensure every control is keyboard-focusable with clear focus rings.',
      },
      {
        title: 'Flexbox Layout & Alignment Patterns',
        phase: 'Phase 2: Modern Layout Engines',
        difficulty: 'easy',
        estimatedMinutes: 30,
        url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_flexible_box_layout',
      },
      {
        title: 'CSS Grid, Auto-Fit & Subgrid',
        phase: 'Phase 2: Modern Layout Engines',
        difficulty: 'medium',
        estimatedMinutes: 40,
        note: 'Build fluid dashboards with minmax() and named grid areas.',
      },
      {
        title: 'Fluid Typography & Container Queries',
        phase: 'Phase 3: Polish & Motion',
        difficulty: 'medium',
        estimatedMinutes: 35,
        note: 'Combine clamp() with @container for reusable components.',
      },
      {
        title: '60fps Keyframes & Reduced Motion Support',
        phase: 'Phase 3: Polish & Motion',
        difficulty: 'hard',
        estimatedMinutes: 40,
        note: 'Animate transform & opacity and respect prefers-reduced-motion.',
      },
    ],
  },
  {
    id: 'tpl_react_nextjs',
    name: 'React & Next.js Mastery',
    color: '#8B5CF6',
    description:
      'Hooks, state architecture, Server vs Client Components, App Router caching, and production TypeScript patterns.',
    tasks: [
      {
        title: 'Component Composition, Props & TypeScript',
        phase: 'Phase 1: React Core',
        difficulty: 'easy',
        estimatedMinutes: 30,
      },
      {
        title: 'Hooks Deep Dive (useState, useEffect, useRef)',
        phase: 'Phase 1: React Core',
        difficulty: 'medium',
        estimatedMinutes: 45,
        url: 'https://react.dev/reference/react',
      },
      {
        title: 'App Router, Layouts & Dynamic Routes',
        phase: 'Phase 2: Next.js App Router',
        difficulty: 'medium',
        estimatedMinutes: 40,
        url: 'https://nextjs.org/docs/app',
      },
      {
        title: 'Server vs Client Components Boundary',
        phase: 'Phase 2: Next.js App Router',
        difficulty: 'hard',
        estimatedMinutes: 50,
        note: 'Keep data fetching on the server and push interactive islands down.',
      },
      {
        title: 'Global State with Zustand & Persistence',
        phase: 'Phase 3: Production Scale',
        difficulty: 'medium',
        estimatedMinutes: 35,
      },
      {
        title: 'Core Web Vitals, Streaming & Suspense',
        phase: 'Phase 3: Production Scale',
        difficulty: 'hard',
        estimatedMinutes: 45,
      },
    ],
  },
  {
    id: 'tpl_git_github',
    name: 'Git & GitHub Essentials',
    color: '#10B981',
    description:
      'Confident daily commits, branching, conflict resolution, interactive rebasing, and clean pull requests.',
    tasks: [
      {
        title: 'Init, Staging Area & Atomic Commits',
        phase: 'Phase 1: Local Workflow',
        difficulty: 'easy',
        estimatedMinutes: 20,
        url: 'https://git-scm.com/docs',
      },
      {
        title: 'Inspecting History with Log, Diff & Reflog',
        phase: 'Phase 1: Local Workflow',
        difficulty: 'easy',
        estimatedMinutes: 25,
      },
      {
        title: 'Branching, Merging & Conflict Resolution',
        phase: 'Phase 2: Branching & Syncing',
        difficulty: 'medium',
        estimatedMinutes: 35,
      },
      {
        title: 'Interactive Rebase & Squash Cleanup',
        phase: 'Phase 2: Branching & Syncing',
        difficulty: 'hard',
        estimatedMinutes: 40,
      },
      {
        title: 'Pull Requests, Code Reviews & CI Checks',
        phase: 'Phase 3: Collaboration',
        difficulty: 'medium',
        estimatedMinutes: 30,
      },
    ],
  },
];
