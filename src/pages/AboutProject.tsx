import { ArrowRight, Code2, Cpu, FolderTree, ShieldCheck } from 'lucide-react';
import type { PageId } from '../types';

interface AboutProjectProps {
  onNavigate: (page: PageId) => void;
}

const FOLDER_STRUCTURE = `ai-student-assistant/
├── index.html                  # Document entry, SEO metadata & Google Fonts
├── package.json                # Full-stack scripts (dev, build, start, lint)
├── server.ts                   # Express server + secure Gemini API routes + Vite middleware
├── server/
│   ├── gemini.ts               # @google/genai client (gemini-4-hydrogen) & JSON schemas
│   └── demoResponses.ts        # Clearly labelled Demo Mode sample generators
├── src/
│   ├── App.tsx                 # Responsive workspace shell & 7-page navigation
│   ├── types.ts                # Shared TypeScript interfaces
│   ├── context/
│   │   └── StudyContext.tsx    # Persistent localStorage state & server mode sync
│   ├── data/
│   │   └── sampleData.ts       # Preloaded realistic college student dataset
│   ├── components/
│   │   ├── Sidebar.tsx         # Collapsible navigation sidebar & student profile
│   │   ├── MarkdownRenderer.tsx# Academic Markdown + code block formatter
│   │   └── DemoBanner.tsx      # Transparent Demo Mode indicator
│   └── pages/
│       ├── HomeDashboard.tsx   # Overview banner, KPIs, quick tools & today's tasks
│       ├── DoubtSolver.tsx     # Step-by-step AI academic chat tutor
│       ├── NotesGenerator.tsx  # Short, detailed & exam-focused study guides
│       ├── QuizGenerator.tsx   # Interactive 4-option MCQ engine with explanations
│       ├── StudyPlanner.tsx    # Subject/task scheduler & daily goal tracker
│       ├── ProgressDashboard.tsx# Recharts study consistency & quiz analytics
│       └── AboutProject.tsx    # Architecture, stack & setup overview
└── README.md                   # Local installation & deployment guide`;

export function AboutProject({ onNavigate }: AboutProjectProps) {
  return (
    <div className="space-y-6">
      {/* Intro Banner */}
      <section className="surface-card rounded-2xl p-6 sm:p-8">
        <p className="text-xs font-medium text-indigo-300">About Project · AI Student Assistant</p>
        <h1 className="mt-2 text-2xl font-semibold text-white sm:text-3xl">
          Study Smarter, Learn Faster.
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-300 sm:text-base">
          AI Student Assistant is a full-stack college learning workspace designed to turn passive cramming into structured active learning. Students can break down difficult concepts in the AI Doubt Solver, generate structured exam notes, drill active recall with AI-built multiple-choice quizzes, plan daily study blocks, and track measurable progress over time.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onNavigate('doubt-solver')}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:from-indigo-400 hover:to-violet-500 transition-colors"
          >
            Try AI Doubt Solver
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('notes-generator')}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-200 hover:border-indigo-400/50 hover:text-white transition-colors"
          >
            Generate Study Notes
          </button>
        </div>
      </section>

      {/* Architecture Highlights */}
      <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="surface-card rounded-2xl p-6 space-y-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-300 border border-indigo-400/20">
            <Code2 className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="text-base font-semibold text-white">Modern React + TypeScript UI</h2>
          <p className="text-sm leading-relaxed text-slate-400">
            Built with React 19, TypeScript, Tailwind CSS v4, Lucide icons, and Recharts for responsive mobile, tablet, and desktop layouts with instant local state persistence.
          </p>
        </div>

        <div className="surface-card rounded-2xl p-6 space-y-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300 border border-violet-400/20">
            <Cpu className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="text-base font-semibold text-white">Google Gemini API Integration</h2>
          <p className="text-sm leading-relaxed text-slate-400">
            Uses the official <code className="font-mono text-xs text-indigo-200">@google/genai</code> SDK with structured JSON response schemas for reliable notes, step-by-step explanations, and valid 4-option MCQs.
          </p>
        </div>

        <div className="surface-card rounded-2xl p-6 space-y-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300 border border-emerald-400/20">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="text-base font-semibold text-white">Secure Backend Architecture</h2>
          <p className="text-sm leading-relaxed text-slate-400">
            All Gemini API calls route through Node.js Express endpoints (<code className="font-mono text-xs text-indigo-200">/api/doubt</code>, <code className="font-mono text-xs text-indigo-200">/api/notes</code>, <code className="font-mono text-xs text-indigo-200">/api/quiz</code>), keeping API credentials strictly server-side with a transparent Demo Mode fallback when unset.
          </p>
        </div>
      </section>

      {/* Folder Structure & Feature Summary */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="surface-card rounded-2xl p-6 xl:col-span-7">
          <div className="flex items-center gap-2 mb-4">
            <FolderTree className="h-4 w-4 text-indigo-400" aria-hidden="true" />
            <h2 className="text-base font-semibold text-white">Project Folder Structure</h2>
          </div>
          <pre className="overflow-x-auto rounded-xl border border-slate-800 bg-[#060A14] p-4 font-mono text-xs leading-relaxed text-slate-300">
            <code>{FOLDER_STRUCTURE}</code>
          </pre>
        </div>

        <div className="surface-card rounded-2xl p-6 xl:col-span-5 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-white">Core Learning Workflow</h2>
            <p className="mt-1 text-xs text-slate-400">
              How all five core modules connect together
            </p>
          </div>

          <ol className="space-y-4 text-sm">
            <li className="space-y-1">
              <div className="font-medium text-white">01. Clarify Concepts (AI Doubt Solver)</div>
              <p className="text-xs leading-relaxed text-slate-400">
                Ask multi-turn questions and receive intuition, numbered steps, worked examples, and follow-up prompts.
              </p>
            </li>
            <li className="space-y-1">
              <div className="font-medium text-white">02. Synthesize Notes (AI Notes Generator)</div>
              <p className="text-xs leading-relaxed text-slate-400">
                Convert syllabus topics into short bullets, detailed guides, key terms, and exportable Markdown files.
              </p>
            </li>
            <li className="space-y-1">
              <div className="font-medium text-white">03. Test Recall (AI Quiz Generator)</div>
              <p className="text-xs leading-relaxed text-slate-400">
                Generate custom difficulty MCQs directly from any topic or saved note, with immediate explanations.
              </p>
            </li>
            <li className="space-y-1">
              <div className="font-medium text-white">04. Organize Time (Smart Study Planner)</div>
              <p className="text-xs leading-relaxed text-slate-400">
                Plan subjects, deadlines, durations, and daily study goals with live completion tracking.
              </p>
            </li>
            <li className="space-y-1">
              <div className="font-medium text-white">05. Measure Growth (Progress Dashboard)</div>
              <p className="text-xs leading-relaxed text-slate-400">
                Visualize weekly study consistency, quiz accuracy trends, and subject completion rates in real time.
              </p>
            </li>
          </ol>
        </div>
      </section>
    </div>
  );
}
