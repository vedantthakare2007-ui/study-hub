import {
  CheckCircle2,
  Circle,
  Plus,
  Search,
  Target,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useStudy } from '../context/StudyContext';
import { SUBJECT_OPTIONS } from '../data/sampleData';
import type { TaskPriority } from '../types';

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function StudyPlanner() {
  const {
    tasks,
    dailyGoals,
    addTask,
    toggleTask,
    deleteTask,
    incrementGoal,
    addDailyGoal,
    deleteDailyGoal,
  } = useStudy();

  // New Task Form State
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState<string>(SUBJECT_OPTIONS[0]);
  const [date, setDate] = useState(getTodayDateString());
  const [time, setTime] = useState('16:00');
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [priority, setPriority] = useState<TaskPriority>('Medium');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Filters
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // New Daily Goal Form
  const [goalLabel, setGoalLabel] = useState('');
  const [goalTarget, setGoalTarget] = useState(2);
  const [goalUnit, setGoalUnit] = useState('sessions');

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 2) {
      setFormError('Please enter a study task title.');
      return;
    }
    setFormError(null);
    addTask({
      title: title.trim(),
      subject,
      date,
      time,
      durationMinutes: Number(durationMinutes) || 45,
      priority,
      notes: notes.trim() || undefined,
    });
    setTitle('');
    setNotes('');
  };

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (goalLabel.trim().length < 2) return;
    addDailyGoal(goalLabel.trim(), Number(goalTarget) || 1, goalUnit.trim() || 'items');
    setGoalLabel('');
    setGoalTarget(2);
  };

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return tasks
      .filter((t) => {
        if (statusFilter === 'pending' && t.completed) return false;
        if (statusFilter === 'completed' && !t.completed) return false;
        if (subjectFilter !== 'all' && t.subject !== subjectFilter) return false;
        if (
          query &&
          !t.title.toLowerCase().includes(query) &&
          !t.subject.toLowerCase().includes(query) &&
          !(t.notes || '').toLowerCase().includes(query)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`);
      });
  }, [tasks, statusFilter, subjectFilter, searchQuery]);

  const completedCount = tasks.filter((t) => t.completed).length;
  const totalScheduledMinutes = tasks
    .filter((t) => !t.completed)
    .reduce((sum, t) => sum + t.durationMinutes, 0);

  return (
    <div className="space-y-6">
      {/* Header Summary Strip */}
      <section className="surface-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-6">
        <div>
          <h1 className="text-xl font-semibold text-white">Smart Study Planner</h1>
          <p className="mt-1 text-sm text-slate-400">
            Schedule subjects, set study dates and times, track daily goals, and check off completed sessions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-right">
          <div>
            <div className="text-xs text-slate-400">Completed</div>
            <div className="font-mono text-xl font-semibold text-emerald-400 tabular-nums">
              {completedCount}/{tasks.length}
            </div>
          </div>
          <div className="h-8 w-px bg-slate-800" aria-hidden="true" />
          <div>
            <div className="text-xs text-slate-400">Remaining Study Load</div>
            <div className="font-mono text-xl font-semibold text-indigo-300 tabular-nums">
              {(totalScheduledMinutes / 60).toFixed(1)} hrs
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left Column: Add Task + Daily Goals */}
        <div className="space-y-6 xl:col-span-5">
          {/* Add Study Task Form */}
          <section className="surface-card rounded-2xl p-6">
            <h2 className="text-base font-semibold text-white mb-4">Add Study Task</h2>

            <form onSubmit={handleCreateTask} className="space-y-4">
              <div>
                <label htmlFor="task-title" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Task Title
                </label>
                <input
                  id="task-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Practice 10 integration by parts problems"
                  className="w-full rounded-xl border border-slate-700/80 bg-slate-900/90 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="task-subject" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Subject
                  </label>
                  <select
                    id="task-subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full rounded-xl border border-slate-700/80 bg-slate-900/90 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-400 focus:outline-none"
                  >
                    {SUBJECT_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="task-priority" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Priority
                  </label>
                  <select
                    id="task-priority"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as TaskPriority)}
                    className="w-full rounded-xl border border-slate-700/80 bg-slate-900/90 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-400 focus:outline-none"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="task-date" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Study Date
                  </label>
                  <input
                    id="task-date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-700/80 bg-slate-900/90 px-3 py-2 text-sm text-slate-100 font-mono focus:border-indigo-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="task-time" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Start Time
                  </label>
                  <input
                    id="task-time"
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full rounded-xl border border-slate-700/80 bg-slate-900/90 px-3 py-2 text-sm text-slate-100 font-mono focus:border-indigo-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="task-duration" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Minutes
                  </label>
                  <input
                    id="task-duration"
                    type="number"
                    min={10}
                    max={300}
                    step={5}
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-700/80 bg-slate-900/90 px-3 py-2 text-sm text-slate-100 font-mono tabular-nums focus:border-indigo-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="task-notes" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Study Notes (optional)
                </label>
                <input
                  id="task-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Chapter pages, formula sheet, or problem numbers..."
                  className="w-full rounded-xl border border-slate-700/80 bg-slate-900/90 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none"
                />
              </div>

              {formError && <p className="text-xs text-rose-400">{formError}</p>}

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:from-indigo-400 hover:to-violet-500 transition-colors"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add to Study Plan</span>
              </button>
            </form>
          </section>

          {/* Daily Study Goals */}
          <section className="surface-card rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-indigo-400" aria-hidden="true" />
                <h2 className="text-base font-semibold text-white">Daily Study Goals</h2>
              </div>
              <span className="font-mono text-xs text-slate-400 tabular-nums">
                {dailyGoals.filter((g) => g.completed).length}/{dailyGoals.length} met
              </span>
            </div>

            <div className="space-y-4">
              {dailyGoals.map((goal) => {
                const pct = Math.min(100, Math.round((goal.current / goal.target) * 100));
                return (
                  <div key={goal.id} className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-sm ${
                          goal.completed ? 'text-emerald-300 font-medium' : 'text-slate-200'
                        }`}
                      >
                        {goal.label}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => incrementGoal(goal.id)}
                          className="rounded-lg border border-indigo-400/30 bg-indigo-500/12 px-2.5 py-1 font-mono text-xs text-indigo-200 hover:bg-indigo-500/25 transition-colors tabular-nums"
                        >
                          {goal.current}/{goal.target} {goal.unit} +1
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteDailyGoal(goal.id)}
                          aria-label={`Remove goal ${goal.label}`}
                          className="rounded-lg p-1 text-slate-500 hover:bg-slate-800 hover:text-rose-400 transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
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

            {/* Quick Add Goal */}
            <form
              onSubmit={handleCreateGoal}
              className="border-t border-slate-800/80 pt-4 space-y-2.5"
            >
              <div className="text-xs font-medium text-slate-400">Add a daily goal</div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={goalLabel}
                  onChange={(e) => setGoalLabel(e.target.value)}
                  placeholder="e.g., Review flashcards"
                  className="flex-1 rounded-lg border border-slate-700/80 bg-slate-900/90 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none"
                />
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={goalTarget}
                  onChange={(e) => setGoalTarget(Number(e.target.value))}
                  aria-label="Goal target count"
                  className="w-16 rounded-lg border border-slate-700/80 bg-slate-900/90 px-2.5 py-2 text-xs text-slate-100 font-mono tabular-nums focus:border-indigo-400 focus:outline-none"
                />
                <input
                  type="text"
                  value={goalUnit}
                  onChange={(e) => setGoalUnit(e.target.value)}
                  placeholder="unit"
                  aria-label="Goal unit"
                  className="w-24 rounded-lg border border-slate-700/80 bg-slate-900/90 px-2.5 py-2 text-xs text-slate-100 focus:border-indigo-400 focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-lg border border-indigo-400/40 bg-indigo-500/20 px-3 py-2 text-xs font-medium text-indigo-200 hover:bg-indigo-500/30 transition-colors whitespace-nowrap"
                >
                  Add
                </button>
              </div>
            </form>
          </section>
        </div>

        {/* Right Column: Filterable Schedule List */}
        <section className="surface-card rounded-2xl p-6 xl:col-span-7 flex flex-col">
          <div className="flex flex-col gap-4 border-b border-slate-800/80 pb-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-white">Scheduled Study Tasks</h2>

              {/* Segmented status filter */}
              <div className="flex items-center gap-1 rounded-lg bg-slate-900 p-1 border border-slate-800">
                {(['all', 'pending', 'completed'] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={`rounded-md px-3 py-1 text-xs font-medium capitalize transition-colors ${
                      statusFilter === status
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-400 hover:text-slate-100'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
              <div className="relative sm:col-span-7">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search tasks by title or note..."
                  className="w-full rounded-xl border border-slate-700/80 bg-slate-900/90 py-2 pl-10 pr-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-5">
                <select
                  value={subjectFilter}
                  onChange={(e) => setSubjectFilter(e.target.value)}
                  aria-label="Filter by subject"
                  className="w-full rounded-xl border border-slate-700/80 bg-slate-900/90 px-3.5 py-2 text-sm text-slate-100 focus:border-indigo-400 focus:outline-none"
                >
                  <option value="all">All Subjects</option>
                  {SUBJECT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {filteredTasks.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center py-16 text-center">
              <p className="text-sm font-medium text-slate-300">No study tasks match your filter.</p>
              <p className="mt-1 text-xs text-slate-500">
                Add a new task on the left or switch your filter selection.
              </p>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-slate-800/75">
              {filteredTasks.map((task) => (
                <li
                  key={task.id}
                  className="flex items-start justify-between gap-4 py-4 first:pt-1 last:pb-0"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <button
                      type="button"
                      onClick={() => toggleTask(task.id)}
                      aria-label={
                        task.completed
                          ? `Mark ${task.title} incomplete`
                          : `Mark ${task.title} complete`
                      }
                      className="mt-0.5 shrink-0 text-slate-400 hover:text-indigo-300 transition-colors"
                    >
                      {task.completed ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                      ) : (
                        <Circle className="h-5 w-5" />
                      )}
                    </button>

                    <div className="min-w-0">
                      <div
                        className={`text-sm font-medium ${
                          task.completed ? 'line-through text-slate-500' : 'text-slate-100'
                        }`}
                      >
                        {task.title}
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400">
                        <span className="text-indigo-300">{task.subject}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {task.date} · {task.time}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{task.durationMinutes} min</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            task.priority === 'High'
                              ? 'text-rose-300 font-medium'
                              : task.priority === 'Medium'
                              ? 'text-amber-300 font-medium'
                              : 'text-slate-400'
                          }
                        >
                          {task.priority} priority
                        </span>
                      </div>

                      {task.notes && (
                        <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                          {task.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => deleteTask(task.id)}
                    aria-label={`Delete task ${task.title}`}
                    className="shrink-0 rounded-lg p-2 text-slate-500 hover:bg-slate-800 hover:text-rose-400 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
