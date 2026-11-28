import { RotateCcw } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useStudy } from '../context/StudyContext';

const BAR_COLORS = ['#6366F1', '#8B5CF6', '#A78BFA', '#38BDF8', '#10B981', '#F59E0B'];

export function ProgressDashboard() {
  const { tasks, dailyGoals, quizAttempts, weeklyStudy, savedNotes, resetSampleData } = useStudy();

  const completedTasks = tasks.filter((t) => t.completed).length;
  const taskCompletionRate = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;

  const totalGoalsCompleted = dailyGoals.filter((g) => g.completed).length;
  const totalStudyHours = weeklyStudy.reduce((sum, d) => sum + d.hours, 0);

  const averageQuizScore =
    quizAttempts.length > 0
      ? Math.round(quizAttempts.reduce((sum, q) => sum + q.percentage, 0) / quizAttempts.length)
      : 0;

  const quizChartData = [...quizAttempts]
    .slice(0, 7)
    .reverse()
    .map((q, idx) => ({
      name: q.topic.length > 14 ? `${q.topic.slice(0, 13)}…` : q.topic,
      fullTitle: q.title,
      score: q.percentage,
      fraction: `${q.score}/${q.total}`,
      idx,
    }));

  // Aggregate subject completion stats from tasks
  const subjectMap = new Map<string, { subject: string; completed: number; total: number }>();
  for (const task of tasks) {
    const entry = subjectMap.get(task.subject) || {
      subject: task.subject,
      completed: 0,
      total: 0,
    };
    entry.total += 1;
    if (task.completed) entry.completed += 1;
    subjectMap.set(task.subject, entry);
  }
  const subjectStats = Array.from(subjectMap.values()).map((s) => ({
    ...s,
    shortName: s.subject.length > 18 ? `${s.subject.slice(0, 17)}…` : s.subject,
    rate: s.total > 0 ? Math.round((s.completed / s.total) * 100) : 0,
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="surface-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-6">
        <div>
          <h1 className="text-xl font-semibold text-white">Student Progress Dashboard</h1>
          <p className="mt-1 text-sm text-slate-400">
            Track completed study tasks, quiz performance trends, weekly study hours, and total study goals achieved.
          </p>
        </div>

        <button
          type="button"
          onClick={resetSampleData}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-300 hover:border-indigo-400/50 hover:text-white transition-colors whitespace-nowrap"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset Sample Data
        </button>
      </section>

      {/* 4 KPI Summary Metrics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="surface-card rounded-xl p-5">
          <div className="text-xs font-medium text-slate-400">Completed Tasks</div>
          <div className="mt-2 font-mono text-2xl font-semibold text-white tabular-nums">
            {completedTasks} / {tasks.length}
          </div>
          <div className="mt-1 text-xs text-emerald-400 tabular-nums">
            {taskCompletionRate}% completion rate
          </div>
        </div>

        <div className="surface-card rounded-xl p-5">
          <div className="text-xs font-medium text-slate-400">Average Quiz Score</div>
          <div className="mt-2 font-mono text-2xl font-semibold text-white tabular-nums">
            {averageQuizScore}%
          </div>
          <div className="mt-1 text-xs text-indigo-300 tabular-nums">
            Across {quizAttempts.length} quizzes taken
          </div>
        </div>

        <div className="surface-card rounded-xl p-5">
          <div className="text-xs font-medium text-slate-400">Weekly Study Hours</div>
          <div className="mt-2 font-mono text-2xl font-semibold text-white tabular-nums">
            {totalStudyHours.toFixed(1)} hrs
          </div>
          <div className="mt-1 text-xs text-slate-400 tabular-nums">
            Avg {(totalStudyHours / 7).toFixed(1)} hrs / day
          </div>
        </div>

        <div className="surface-card rounded-xl p-5">
          <div className="text-xs font-medium text-slate-400">Study Goals Completed</div>
          <div className="mt-2 font-mono text-2xl font-semibold text-white tabular-nums">
            {totalGoalsCompleted} / {dailyGoals.length}
          </div>
          <div className="mt-1 text-xs text-violet-300 tabular-nums">
            {savedNotes.length} notes saved in library
          </div>
        </div>
      </section>

      {/* Primary Charts Row */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Weekly Study Hours Area Chart */}
        <div className="surface-card rounded-2xl p-6 xl:col-span-7">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-white">Weekly Study Consistency</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Focused study hours logged over the last 7 days
            </p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyStudy} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="studyHoursGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#818CF8" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#6366F1" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis
                  dataKey="day"
                  stroke="#94A3B8"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#94A3B8"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  unit="h"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    border: '1px solid rgba(129, 140, 248, 0.3)',
                    borderRadius: '0.75rem',
                    color: '#F8FAFC',
                    fontSize: '12px',
                  }}
                  formatter={(value: unknown) => [`${value} hrs`, 'Study Time']}
                />
                <Area
                  type="monotone"
                  dataKey="hours"
                  stroke="#818CF8"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#studyHoursGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quiz Score Bar Chart */}
        <div className="surface-card rounded-2xl p-6 xl:col-span-5">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-white">Quiz Performance Trend</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Accuracy percentage across your recent practice quizzes
            </p>
          </div>

          <div className="h-72 w-full">
            {quizChartData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                Complete a quiz in Quiz Generator to see score analytics.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={quizChartData} margin={{ top: 8, right: 8, left: -18, bottom: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                  <XAxis
                    dataKey="name"
                    stroke="#94A3B8"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    interval={0}
                    angle={-15}
                    textAnchor="end"
                  />
                  <YAxis
                    domain={[0, 100]}
                    stroke="#94A3B8"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    unit="%"
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0F172A',
                      border: '1px solid rgba(129, 140, 248, 0.3)',
                      borderRadius: '0.75rem',
                      color: '#F8FAFC',
                      fontSize: '12px',
                    }}
                    formatter={(value: unknown) => [`${value}%`, 'Score']}
                  />
                  <Bar dataKey="score" radius={[6, 6, 0, 0]} maxBarSize={38}>
                    {quizChartData.map((entry, index) => (
                      <Cell
                        key={`cell-${entry.idx}`}
                        fill={BAR_COLORS[index % BAR_COLORS.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </section>

      {/* Bottom Row: Subject Progress Breakdown + Quiz Score Table */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Subject Completion Breakdown */}
        <div className="surface-card rounded-2xl p-6 xl:col-span-5">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-white">Progress by Subject</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Completed study planner tasks per course
            </p>
          </div>

          <div className="space-y-4">
            {subjectStats.map((item) => (
              <div key={item.subject} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-200 truncate pr-3">{item.subject}</span>
                  <span className="font-mono text-slate-400 tabular-nums shrink-0">
                    {item.completed}/{item.total} tasks ({item.rate}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-300"
                    style={{ width: `${item.rate}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Full Quiz Scores Table */}
        <div className="surface-card rounded-2xl p-6 xl:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-white">Quiz Score Log</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Every completed quiz automatically updates your mastery stats
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800/80 text-xs text-slate-400">
                  <th className="py-2.5 pr-4 font-medium">Topic</th>
                  <th className="py-2.5 pr-4 font-medium">Subject</th>
                  <th className="py-2.5 pr-4 font-medium">Date</th>
                  <th className="py-2.5 text-right font-medium">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {quizAttempts.map((q) => (
                  <tr key={q.id} className="hover:bg-slate-800/35 transition-colors">
                    <td className="py-3 pr-4 font-medium text-slate-100">{q.title}</td>
                    <td className="py-3 pr-4 text-xs text-slate-400">{q.subject}</td>
                    <td className="py-3 pr-4 font-mono text-xs text-slate-400 tabular-nums">
                      {q.completedAt}
                    </td>
                    <td className="py-3 text-right font-mono tabular-nums whitespace-nowrap">
                      <span
                        className={`font-semibold ${
                          q.percentage >= 80
                            ? 'text-emerald-400'
                            : q.percentage >= 60
                            ? 'text-amber-300'
                            : 'text-rose-400'
                        }`}
                      >
                        {q.percentage}%
                      </span>
                      <span className="ml-1.5 text-xs text-slate-500">
                        {q.score}/{q.total}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
