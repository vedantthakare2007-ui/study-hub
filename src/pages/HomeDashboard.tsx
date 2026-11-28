import {
  ArrowRight,
  BookOpenText,
  CalendarClock,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  MessageSquareText,
} from 'lucide-react';
import { useState } from 'react';
import { useStudy } from '../context/StudyContext';
import type { PageId } from '../types';

interface HomeDashboardProps {
  onNavigate: (page: PageId) => void;
}

const HERO_IMAGE_URL = '/src/assets/images/hero_study_workspace_1795854310099.jpg';

export function HomeDashboard({ onNavigate }: HomeDashboardProps) {
  const { tasks, dailyGoals, savedNotes, quizAttempts, toggleTask, incrementGoal } = useStudy();
  const [heroError, setHeroError] = useState(false);

  const completedTasks = tasks.filter((t) => t.completed).length;
  const completedGoals = dailyGoals.filter((g) => g.completed).length;
  const avgQuizScore =
    quizAttempts.length > 0
      ? Math.round(
          quizAttempts.reduce((acc, item) => acc + item.percentage, 0) / quizAttempts.length
        )
      : 0;

  const upcomingTasks = [...tasks]
    .sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      return `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`);
    })
    .slice(0, 5);

  const recentQuizzes = quizAttempts.slice(0, 4);

  const quickTools = [
    {
      id: 'doubt-solver' as PageId,
      title: 'AI Doubt Solver',
      description:
        'Ask tough homework or lecture questions and receive clear step-by-step explanations with worked examples.',
      cta: 'Start asking',
      icon: MessageSquareText,
      meta: 'Interactive chat · Step-by-step',
    },
    {
      id: 'notes-generator' as PageId,
      title: 'AI Notes Generator',
      description:
        'Turn any syllabus topic into crisp short revision bullets, detailed conceptual breakdowns, and key exam points.',
      cta: 'Generate notes',
      icon: BookOpenText,
      meta: `${savedNotes.length} saved guides`,
    },
    {
      id: 'quiz-generator' as PageId,
      title: 'AI Quiz Generator',
      description:
        'Test active recall with tailored 4-option MCQs, instant answer explanations, and automatic score tracking.',
      cta: 'Create a quiz',
      icon: ClipboardCheck,
      meta: `${quizAttempts.length} quizzes completed`,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Hero Banner — Single Focal Anchor */}
      <section className="relative overflow-hidden rounded-2xl border border-indigo-400/20 bg-[#0F172A]">
        {!heroError ? (
          <img
            src={HERO_IMAGE_URL}
            alt="Quiet evening university study desk with warm lamp light and open notebook"
            referrerPolicy="no-referrer"
            onError={() => setHeroError(true)}
            className="absolute inset-0 h-full w-full object-cover object-center opacity-55"
          />
        ) : (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-br from-[#0F172A] via-[#1E1B4B] to-[#312E81]"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#070B16]/95 via-[#0C1328]/85 to-[#1E1B4B]/45"
        />

        <div className="relative z-10 flex flex-col justify-between gap-6 p-7 sm:p-9 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-medium tracking-wide text-indigo-300">
              AI Student Assistant · Fall Semester Workspace
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Study Smarter, Learn Faster.
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Clarify complex concepts step by step, build structured exam notes in seconds, drill with adaptive practice quizzes, and keep your daily study schedule on track.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('doubt-solver')}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-950/60 transition-transform duration-150 hover:-translate-y-0.5 hover:from-indigo-400 hover:to-violet-500 whitespace-nowrap"
            >
              Ask a Doubt
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('study-planner')}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-600/70 bg-slate-900/75 px-4 py-2.5 text-sm font-medium text-slate-100 transition-colors hover:border-indigo-400/50 hover:bg-slate-800/90 whitespace-nowrap"
            >
              Open Planner
            </button>
          </div>
        </div>
      </section>

      {/* Full-Width 4-Column KPI Strip */}
      <section aria-label="Study summary metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="surface-card rounded-xl p-5">
          <div className="text-xs font-medium text-slate-400">Tasks Completed</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-semibold text-white tabular-nums">
              {completedTasks}/{tasks.length}
            </span>
            <span className="text-xs text-emerald-400 tabular-nums">
              {tasks.length > 0 ? `${Math.round((completedTasks / tasks.length) * 100)}%` : '0%'} done
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-400">Across scheduled college subjects</p>
        </div>

        <div className="surface-card rounded-xl p-5">
          <div className="text-xs font-medium text-slate-400">Average Quiz Score</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-semibold text-white tabular-nums">
              {avgQuizScore}%
            </span>
            <span className="text-xs text-indigo-300 tabular-nums">
              {quizAttempts.length} attempts
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-400">Active recall practice accuracy</p>
        </div>

        <div className="surface-card rounded-xl p-5">
          <div className="text-xs font-medium text-slate-400">Daily Goals Achieved</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-semibold text-white tabular-nums">
              {completedGoals}/{dailyGoals.length}
            </span>
            <span className="text-xs text-violet-300">Today</span>
          </div>
          <p className="mt-1.5 text-xs text-slate-400">Click any goal below to log progress</p>
        </div>

        <div className="surface-card rounded-xl p-5">
          <div className="text-xs font-medium text-slate-400">Study Notes Library</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-semibold text-white tabular-nums">
              {savedNotes.length}
            </span>
            <span className="text-xs text-slate-300">guides saved</span>
          </div>
          <p className="mt-1.5 text-xs text-slate-400">Ready for quick exam revision</p>
        </div>
      </section>

      {/* Core AI Learning Tools */}
      <section aria-label="AI Learning Tools">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="text-xl font-semibold text-white">AI Study Workspace</h2>
          <button
            type="button"
            onClick={() => onNavigate('progress')}
            className="text-sm font-medium text-indigo-300 hover:text-indigo-200 transition-colors whitespace-nowrap"
          >
            View full analytics
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {quickTools.map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => onNavigate(tool.id)}
                className="surface-card surface-card-hover group flex flex-col justify-between rounded-2xl p-6 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-300 border border-indigo-400/20">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="text-xs text-slate-400">{tool.meta}</span>
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-white group-hover:text-indigo-200 transition-colors">
                    {tool.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{tool.description}</p>
                </div>

                <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-indigo-300 group-hover:text-indigo-200">
                  <span>{tool.cta}</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Two-Column Split: Upcoming Schedule & Daily Goals / Recent Quizzes */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: Today's & Upcoming Tasks */}
        <div className="surface-card rounded-2xl p-6 xl:col-span-7">
          <div className="flex items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
            <div>
              <h2 className="text-lg font-semibold text-white">Study Schedule</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Check off tasks as you finish each session
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('study-planner')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-300 hover:text-indigo-200 whitespace-nowrap"
            >
              <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
              Manage planner
            </button>
          </div>

          <ul className="mt-4 divide-y divide-slate-800/70">
            {upcomingTasks.map((task) => (
              <li key={task.id} className="flex items-start gap-3.5 py-3.5 first:pt-1 last:pb-0">
                <button
                  type="button"
                  onClick={() => toggleTask(task.id)}
                  aria-label={task.completed ? `Mark "${task.title}" incomplete` : `Mark "${task.title}" complete`}
                  className="mt-0.5 shrink-0 text-slate-400 hover:text-indigo-300 transition-colors"
                >
                  {task.completed ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                  ) : (
                    <Circle className="h-5 w-5" />
                  )}
                </button>
                <div className="min-w-0 flex-1">
                  <div
                    className={`text-sm font-medium ${
                      task.completed ? 'line-through text-slate-500' : 'text-slate-100'
                    }`}
                  >
                    {task.title}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400">
                    <span>{task.subject}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {task.date} at {task.time}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{task.durationMinutes} min</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        task.priority === 'High'
                          ? 'text-rose-300'
                          : task.priority === 'Medium'
                          ? 'text-amber-300'
                          : 'text-slate-400'
                      }
                    >
                      {task.priority} priority
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Right: Daily Goals & Recent Quiz Scores */}
        <div className="space-y-6 xl:col-span-5">
          <div className="surface-card rounded-2xl p-6">
            <div className="flex items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
              <h2 className="text-lg font-semibold text-white">Daily Study Goals</h2>
              <span className="font-mono text-xs text-indigo-300 tabular-nums">
                {completedGoals}/{dailyGoals.length} complete
              </span>
            </div>

            <div className="mt-4 space-y-4">
              {dailyGoals.map((goal) => {
                const pct = Math.min(100, Math.round((goal.current / goal.target) * 100));
                return (
                  <div key={goal.id} className="space-y-2">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm text-slate-200">{goal.label}</span>
                      <button
                        type="button"
                        onClick={() => incrementGoal(goal.id)}
                        className="font-mono text-xs font-medium text-indigo-300 hover:text-indigo-200 tabular-nums whitespace-nowrap shrink-0"
                        title="Click to log +1 progress"
                      >
                        {goal.current}/{goal.target} {goal.unit} (+1)
                      </button>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          goal.completed
                            ? 'bg-emerald-400'
                            : 'bg-gradient-to-r from-indigo-500 to-violet-500'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="surface-card rounded-2xl p-6">
            <div className="flex items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
              <h2 className="text-lg font-semibold text-white">Recent Quiz Scores</h2>
              <button
                type="button"
                onClick={() => onNavigate('quiz-generator')}
                className="text-xs font-medium text-indigo-300 hover:text-indigo-200 whitespace-nowrap"
              >
                Take new quiz
              </button>
            </div>

            <ul className="mt-3 divide-y divide-slate-800/70">
              {recentQuizzes.map((quiz) => (
                <li key={quiz.id} className="flex items-center justify-between gap-4 py-3 first:pt-1 last:pb-0">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-100 truncate">{quiz.title}</div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      {quiz.subject} · {quiz.completedAt}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div
                      className={`font-mono text-sm font-semibold tabular-nums ${
                        quiz.percentage >= 80
                          ? 'text-emerald-400'
                          : quiz.percentage >= 60
                          ? 'text-amber-300'
                          : 'text-rose-400'
                      }`}
                    >
                      {quiz.percentage}%
                    </div>
                    <div className="font-mono text-xs text-slate-400 tabular-nums">
                      {quiz.score}/{quiz.total}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
