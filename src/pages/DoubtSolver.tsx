import { AlertCircle, Loader2, RotateCcw, Send, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { useStudy } from '../context/StudyContext';
import { SUBJECT_OPTIONS } from '../data/sampleData';
import type { DoubtMessage } from '../types';

const STARTER_DOUBTS = [
  {
    subject: 'Data Structures & Algorithms',
    question: 'Explain Big-O time complexity and compare O(log n) vs O(n log n) with examples.',
  },
  {
    subject: 'Linear Algebra',
    question: 'What is the geometric intuition behind eigenvalues and eigenvectors? Include a 2x2 example.',
  },
  {
    subject: 'Operating Systems',
    question: 'How does Round Robin CPU scheduling differ from Shortest Job First (SJF)?',
  },
  {
    subject: 'Organic Chemistry',
    question: 'Compare SN1 and SN2 nucleophilic substitution mechanisms with solvent and stereochemistry rules.',
  },
];

export function DoubtSolver() {
  const { doubtMessages, appendDoubtMessages, clearDoubtChat } = useStudy();
  const [subject, setSubject] = useState<string>(SUBJECT_OPTIONS[0]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const scrollEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [doubtMessages, loading]);

  const sendQuestion = async (questionText: string, overrideSubject?: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    const chosenSubject = overrideSubject || subject;
    setError(null);
    setLastFailedPrompt(null);
    setInput('');

    const timeLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMessage: DoubtMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      subject: chosenSubject,
      timestamp: timeLabel,
    };

    const historyForApi = doubtMessages
      .filter((m) => m.id !== 'welcome-msg')
      .slice(-6)
      .map((m) => ({ role: m.role, content: m.content }));

    appendDoubtMessages([userMessage]);
    setLoading(true);

    try {
      const response = await fetch('/api/doubt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: trimmed,
          subject: chosenSubject,
          history: historyForApi,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Could not retrieve an explanation from the server.');
      }

      const aiMessage: DoubtMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: data.answer,
        subject: chosenSubject,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        followUps: Array.isArray(data.followUps) ? data.followUps : [],
        mode: data.mode === 'demo' ? 'demo' : 'live',
      };

      appendDoubtMessages([aiMessage]);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Network error while solving your doubt.';
      setError(message);
      setLastFailedPrompt(trimmed);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendQuestion(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendQuestion(input);
    }
  };

  return (
    <div className="flex flex-col gap-5 h-[calc(100vh-10.5rem)] min-h-[560px]">
      {/* Controls bar */}
      <div className="surface-card flex flex-wrap items-center justify-between gap-4 rounded-2xl px-5 py-4">
        <div>
          <h1 className="text-xl font-semibold text-white">AI Doubt Solver</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Step-by-step explanations with concrete worked examples
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-xs text-slate-300">
            <span className="whitespace-nowrap">Subject</span>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-100 focus:border-indigo-400 focus:outline-none"
            >
              {SUBJECT_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
              <option value="General Academics">General Academics</option>
            </select>
          </label>

          <button
            type="button"
            onClick={clearDoubtChat}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/80 px-3 py-2 text-xs font-medium text-slate-300 hover:border-slate-600 hover:text-white transition-colors whitespace-nowrap"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Reset chat
          </button>
        </div>
      </div>

      {/* Chat Viewport */}
      <div className="surface-card flex flex-1 flex-col overflow-hidden rounded-2xl">
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {doubtMessages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
              >
                <div className="mb-1.5 flex items-center gap-2 text-xs text-slate-400">
                  <span className="font-medium text-slate-300">
                    {isUser ? 'You' : 'AI Tutor'}
                  </span>
                  {msg.subject && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{msg.subject}</span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{msg.timestamp}</span>
                  {msg.mode === 'demo' && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-amber-300 font-medium">Demo Mode</span>
                    </>
                  )}
                </div>

                <div
                  className={`max-w-3xl rounded-2xl px-5 py-4 ${
                    isUser
                      ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm leading-relaxed'
                      : 'bg-slate-900/90 border border-slate-800/90 text-slate-100'
                  }`}
                >
                  {isUser ? (
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  ) : (
                    <MarkdownRenderer content={msg.content} />
                  )}
                </div>

                {/* Follow-up suggestions */}
                {!isUser && msg.followUps && msg.followUps.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2 max-w-3xl">
                    {msg.followUps.map((followUp) => (
                      <button
                        key={followUp}
                        type="button"
                        disabled={loading}
                        onClick={() => sendQuestion(followUp)}
                        className="rounded-lg border border-indigo-400/25 bg-indigo-500/10 px-3 py-1.5 text-left text-xs font-medium text-indigo-200 hover:bg-indigo-500/20 hover:border-indigo-400/45 transition-colors disabled:opacity-50"
                      >
                        {followUp}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          {/* Starter question cards when only welcome message is present */}
          {doubtMessages.length === 1 && !loading && (
            <div className="pt-2">
              <p className="mb-3 text-xs font-medium text-slate-400">
                Try one of these college study questions
              </p>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {STARTER_DOUBTS.map((item) => (
                  <button
                    key={item.question}
                    type="button"
                    onClick={() => {
                      setSubject(item.subject);
                      sendQuestion(item.question, item.subject);
                    }}
                    className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 text-left transition-colors hover:border-indigo-400/40 hover:bg-slate-900"
                  >
                    <div className="text-xs font-medium text-indigo-300">{item.subject}</div>
                    <div className="mt-1 text-sm text-slate-200 leading-snug">{item.question}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Loading state */}
          {loading && (
            <div className="flex items-start gap-3">
              <div className="flex items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/90 px-5 py-4 text-sm text-slate-300">
                <Loader2 className="h-4 w-4 animate-spin text-indigo-400" aria-hidden="true" />
                <span>Breaking down your question step by step...</span>
              </div>
            </div>
          )}

          {/* Error state */}
          {error && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
            >
              <div className="flex items-center gap-2.5">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
                <span>{error}</span>
              </div>
              {lastFailedPrompt && (
                <button
                  type="button"
                  onClick={() => sendQuestion(lastFailedPrompt)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-rose-500/20 px-3 py-1.5 text-xs font-medium text-rose-100 hover:bg-rose-500/30 transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Retry
                </button>
              )}
            </div>
          )}

          <div ref={scrollEndRef} />
        </div>

        {/* Input Composer */}
        <form
          onSubmit={handleSubmit}
          className="border-t border-slate-800/80 bg-[#0A1022]/90 p-4"
        >
          <div className="flex items-end gap-3">
            <textarea
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask any academic question (e.g., How does dynamic programming solve the 0/1 knapsack problem?)"
              disabled={loading}
              className="flex-1 resize-none rounded-xl border border-slate-700/80 bg-slate-900/90 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={loading || input.trim().length < 3}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-5 text-sm font-semibold text-white transition-all hover:from-indigo-400 hover:to-violet-500 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Send className="h-4 w-4" aria-hidden="true" />
              )}
              <span>Ask</span>
            </button>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Press Enter to send · Shift + Enter for a new line
          </p>
        </form>
      </div>
    </div>
  );
}
