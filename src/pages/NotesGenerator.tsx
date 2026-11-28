import {
  AlertCircle,
  BookOpenText,
  Check,
  ClipboardCheck,
  Copy,
  Download,
  Loader2,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { useStudy } from '../context/StudyContext';
import { SUBJECT_OPTIONS } from '../data/sampleData';
import type { PageId, StudyNote } from '../types';

type NoteTab = 'short' | 'detailed' | 'important' | 'terms';

const SAMPLE_TOPICS = [
  { topic: 'Deadlocks and Banker Algorithm', subject: 'Operating Systems' },
  { topic: 'AVL Trees and Rotations', subject: 'Data Structures & Algorithms' },
  { topic: 'Thermodynamics Laws & Entropy', subject: 'Physics & Mechanics' },
  { topic: 'Database Normalization (1NF to BCNF)', subject: 'Database Systems' },
];

interface NotesGeneratorProps {
  onNavigateWithTopic: (page: PageId, topic: string, subject: string) => void;
}

export function NotesGenerator({ onNavigateWithTopic }: NotesGeneratorProps) {
  const { savedNotes, saveNote, deleteNote } = useStudy();

  const [topic, setTopic] = useState('');
  const [subject, setSubject] = useState<string>(SUBJECT_OPTIONS[0]);
  const [level, setLevel] = useState('Undergraduate');
  const [activeTab, setActiveTab] = useState<NoteTab>('short');
  const [selectedNoteId, setSelectedNoteId] = useState<string>(savedNotes[0]?.id || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const activeNote: StudyNote | undefined =
    savedNotes.find((n) => n.id === selectedNoteId) || savedNotes[0];

  const handleGenerate = async (e?: React.FormEvent, presetTopic?: string, presetSubject?: string) => {
    if (e) e.preventDefault();
    const targetTopic = (presetTopic ?? topic).trim();
    const targetSubject = presetSubject ?? subject;

    if (targetTopic.length < 2) {
      setError('Please enter a topic name to generate study notes.');
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const response = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: targetTopic,
          subject: targetSubject,
          level,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate study notes.');
      }

      const created = saveNote({
        title: data.notes.title,
        topic: targetTopic,
        subject: data.notes.subject || targetSubject,
        level,
        summary: data.notes.summary,
        shortNotes: data.notes.shortNotes || [],
        detailedNotes: data.notes.detailedNotes || [],
        importantPoints: data.notes.importantPoints || [],
        keyTerms: data.notes.keyTerms || [],
        studyTip: data.notes.studyTip || '',
        mode: data.mode === 'demo' ? 'demo' : 'live',
      });

      setSelectedNoteId(created.id);
      setActiveTab('short');
      setTopic('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate notes right now.');
    } finally {
      setLoading(false);
    }
  };

  const formatNoteAsMarkdown = (note: StudyNote): string => {
    const lines: string[] = [
      `# ${note.title}`,
      `Subject: ${note.subject} | Level: ${note.level} | Created: ${note.createdAt}`,
      '',
      `## Overview`,
      note.summary,
      '',
      `## Short Revision Notes`,
      ...note.shortNotes.map((b) => `- ${b}`),
      '',
      `## Detailed Notes`,
      ...note.detailedNotes.flatMap((sec) => [
        `### ${sec.heading}`,
        sec.content,
        sec.example ? `> Example: ${sec.example}` : '',
        '',
      ]),
      `## Important Exam Points`,
      ...note.importantPoints.map((p, i) => `${i + 1}. ${p}`),
      '',
      `## Key Terms`,
      ...note.keyTerms.map((t) => `- **${t.term}**: ${t.definition}`),
      '',
      `## Active Recall Study Tip`,
      note.studyTip,
    ];
    return lines.join('\n');
  };

  const handleCopyMarkdown = async () => {
    if (!activeNote) return;
    try {
      await navigator.clipboard.writeText(formatNoteAsMarkdown(activeNote));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleDownloadMarkdown = () => {
    if (!activeNote) return;
    const blob = new Blob([formatNoteAsMarkdown(activeNote)], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${activeNote.topic.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-notes.md`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Generator Form */}
      <section className="surface-card rounded-2xl p-6">
        <div className="mb-5">
          <h1 className="text-xl font-semibold text-white">AI Notes Generator</h1>
          <p className="mt-1 text-sm text-slate-400">
            Generate short revision bullets, detailed conceptual notes, important exam points, and key terms in student-friendly language.
          </p>
        </div>

        <form onSubmit={handleGenerate} className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <label htmlFor="notes-topic" className="block text-xs font-medium text-slate-300 mb-1.5">
              Topic or Chapter Name
            </label>
            <input
              id="notes-topic"
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., Virtual Memory & Paging, Bayes Theorem..."
              className="w-full rounded-xl border border-slate-700/80 bg-slate-900/90 px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none"
            />
          </div>

          <div className="lg:col-span-3">
            <label htmlFor="notes-subject" className="block text-xs font-medium text-slate-300 mb-1.5">
              Subject
            </label>
            <select
              id="notes-subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-xl border border-slate-700/80 bg-slate-900/90 px-3.5 py-2.5 text-sm text-slate-100 focus:border-indigo-400 focus:outline-none"
            >
              {SUBJECT_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
              <option value="General Studies">General Studies</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="notes-level" className="block text-xs font-medium text-slate-300 mb-1.5">
              Depth Level
            </label>
            <select
              id="notes-level"
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="w-full rounded-xl border border-slate-700/80 bg-slate-900/90 px-3.5 py-2.5 text-sm text-slate-100 focus:border-indigo-400 focus:outline-none"
            >
              <option value="Introductory">Introductory</option>
              <option value="Undergraduate">Undergraduate</option>
              <option value="Exam Revision">Exam Revision</option>
            </select>
          </div>

          <div className="lg:col-span-2 flex items-end">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full h-[42px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-4 text-sm font-semibold text-white transition-all hover:from-indigo-400 hover:to-violet-500 disabled:opacity-50 whitespace-nowrap"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Generating</span>
                </>
              ) : (
                <span>Generate Notes</span>
              )}
            </button>
          </div>
        </form>

        {/* Quick Topic Suggestions */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400 mr-1">Quick topics:</span>
          {SAMPLE_TOPICS.map((item) => (
            <button
              key={item.topic}
              type="button"
              disabled={loading}
              onClick={() => {
                setTopic(item.topic);
                setSubject(item.subject);
                handleGenerate(undefined, item.topic, item.subject);
              }}
              className="rounded-lg border border-slate-700/80 bg-slate-900/70 px-3 py-1.5 text-xs text-slate-300 hover:border-indigo-400/50 hover:text-white transition-colors disabled:opacity-50"
            >
              {item.topic}
            </button>
          ))}
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-center gap-2.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}
      </section>

      {/* Main Split: Saved Library + Active Note Viewer */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Saved Notes Sidebar List */}
        <div className="surface-card rounded-2xl p-5 xl:col-span-4 h-fit">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3.5">
            <h2 className="text-base font-semibold text-white">Saved Notes</h2>
            <span className="font-mono text-xs text-slate-400 tabular-nums">
              {savedNotes.length} guides
            </span>
          </div>

          {savedNotes.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-400">
              Generate your first study guide above to save it here.
            </div>
          ) : (
            <ul className="mt-3 space-y-2">
              {savedNotes.map((note) => {
                const isSelected = activeNote?.id === note.id;
                return (
                  <li
                    key={note.id}
                    className={`group flex items-start justify-between gap-2 rounded-xl border p-3.5 transition-colors ${
                      isSelected
                        ? 'border-indigo-400/45 bg-indigo-500/12'
                        : 'border-slate-800/80 bg-slate-900/50 hover:border-slate-700'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedNoteId(note.id)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="text-sm font-medium text-slate-100 truncate">
                        {note.title}
                      </div>
                      <div className="mt-1 text-xs text-slate-400 truncate">
                        {note.subject} · {note.createdAt}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteNote(note.id)}
                      aria-label={`Delete note ${note.title}`}
                      className="shrink-0 rounded-lg p-1.5 text-slate-500 hover:bg-slate-800 hover:text-rose-400 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Active Study Guide View */}
        <div className="surface-card rounded-2xl p-6 xl:col-span-8">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <Loader2 className="h-8 w-8 animate-spin text-indigo-400" aria-hidden="true" />
              <p className="mt-4 text-base font-medium text-white">
                Structuring your study guide...
              </p>
              <p className="mt-1 text-sm text-slate-400">
                Preparing short revision points, detailed sections, examples, and key exam takeaways.
              </p>
            </div>
          ) : activeNote ? (
            <div className="space-y-6">
              {/* Header & Export Actions */}
              <div className="flex flex-col gap-4 border-b border-slate-800/80 pb-5 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span className="text-indigo-300 font-medium">{activeNote.subject}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeNote.level}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{activeNote.createdAt}</span>
                    {activeNote.mode === 'demo' && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-amber-300 font-medium">Demo Mode</span>
                      </>
                    )}
                  </div>
                  <h2 className="mt-1.5 text-2xl font-semibold text-white">{activeNote.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">{activeNote.summary}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleCopyMarkdown}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 hover:border-indigo-400/50 hover:text-white transition-colors whitespace-nowrap"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadMarkdown}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 hover:border-indigo-400/50 hover:text-white transition-colors whitespace-nowrap"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Export .md</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigateWithTopic('quiz-generator', activeNote.topic, activeNote.subject)
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-500/20 border border-indigo-400/35 px-3 py-2 text-xs font-medium text-indigo-200 hover:bg-indigo-500/30 transition-colors whitespace-nowrap"
                  >
                    <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Quiz this topic</span>
                  </button>
                </div>
              </div>

              {/* Interactive View Tabs */}
              <div
                role="tablist"
                aria-label="Study note sections"
                className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-900/90 p-1 border border-slate-800/80"
              >
                {(
                  [
                    { id: 'short', label: 'Short Notes' },
                    { id: 'detailed', label: 'Detailed Notes' },
                    { id: 'important', label: 'Important Points' },
                    { id: 'terms', label: 'Key Terms' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    role="tab"
                    type="button"
                    aria-selected={activeTab === tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex-1 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                      activeTab === tab.id
                        ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-slate-100'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              {activeTab === 'short' && (
                <div className="space-y-4">
                  <ul className="space-y-3">
                    {activeNote.shortNotes.map((point, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-3 text-sm leading-relaxed text-slate-200"
                      >
                        <span className="mt-0.5 font-mono text-xs font-semibold text-indigo-400 tabular-nums">
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {activeTab === 'detailed' && (
                <div className="space-y-6">
                  {activeNote.detailedNotes.map((section, idx) => (
                    <article
                      key={idx}
                      className="space-y-2.5 border-b border-slate-800/70 pb-5 last:border-b-0 last:pb-0"
                    >
                      <h3 className="text-base font-semibold text-white">{section.heading}</h3>
                      <p className="text-sm leading-relaxed text-slate-300">{section.content}</p>
                      {section.example && (
                        <div className="rounded-xl border border-indigo-400/20 bg-indigo-500/8 px-4 py-3 text-sm text-indigo-100">
                          <span className="font-semibold text-indigo-300">Example: </span>
                          {section.example}
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              )}

              {activeTab === 'important' && (
                <div className="space-y-4">
                  <ol className="space-y-3">
                    {activeNote.importantPoints.map((point, idx) => (
                      <li
                        key={idx}
                        className="rounded-xl border border-slate-800 bg-slate-900/75 px-4 py-3 text-sm leading-relaxed text-slate-200"
                      >
                        <span className="mr-2 font-mono text-xs font-semibold text-violet-300 tabular-nums">
                          #{idx + 1}
                        </span>
                        {point}
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {activeTab === 'terms' && (
                <div className="divide-y divide-slate-800/80">
                  {activeNote.keyTerms.map((item, idx) => (
                    <div key={idx} className="py-3.5 first:pt-0 last:pb-0">
                      <dt className="text-sm font-semibold text-indigo-200">{item.term}</dt>
                      <dd className="mt-1 text-sm leading-relaxed text-slate-300">
                        {item.definition}
                      </dd>
                    </div>
                  ))}
                </div>
              )}

              {/* Active Recall Study Tip */}
              {activeNote.studyTip && (
                <div className="rounded-xl border border-violet-400/25 bg-violet-500/10 px-4 py-3.5 text-sm text-violet-100">
                  <span className="font-semibold text-violet-200">Active Recall Tip: </span>
                  {activeNote.studyTip}
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <BookOpenText className="h-9 w-9 text-slate-500" aria-hidden="true" />
              <p className="mt-3 text-sm text-slate-400">
                Select a saved note or generate a new study guide above.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
