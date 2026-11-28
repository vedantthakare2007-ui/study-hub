import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useStudy } from '../context/StudyContext';
import { SUBJECT_OPTIONS } from '../data/sampleData';
import type { PageId, QuizPayload } from '../types';

const QUICK_QUIZ_TOPICS = [
  { topic: 'Binary Search Trees & Heaps', subject: 'Data Structures & Algorithms' },
  { topic: 'Matrix Determinants & Eigenvalues', subject: 'Linear Algebra' },
  { topic: 'Process Scheduling & Deadlocks', subject: 'Operating Systems' },
  { topic: 'Supply, Demand & Elasticity', subject: 'Microeconomics' },
];

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

interface QuizGeneratorProps {
  initialTopic?: string;
  initialSubject?: string;
  onClearPrefill?: () => void;
  onNavigate: (page: PageId) => void;
}

export function QuizGenerator({
  initialTopic = '',
  initialSubject = '',
  onClearPrefill,
  onNavigate,
}: QuizGeneratorProps) {
  const { quizAttempts, recordQuizAttempt } = useStudy();

  const [topic, setTopic] = useState(initialTopic);
  const [subject, setSubject] = useState(initialSubject || SUBJECT_OPTIONS[0]);
  const [count, setCount] = useState(5);
  const [difficulty, setDifficulty] = useState('Medium');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [quiz, setQuiz] = useState<QuizPayload | null>(null);
  const [quizMode, setQuizMode] = useState<'live' | 'demo'>('live');

  // Active quiz state
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (initialTopic) {
      setTopic(initialTopic);
      if (initialSubject) setSubject(initialSubject);
      onClearPrefill?.();
    }
  }, [initialTopic, initialSubject, onClearPrefill]);

  const startQuizGeneration = async (
    e?: React.FormEvent,
    presetTopic?: string,
    presetSubject?: string
  ) => {
    if (e) e.preventDefault();
    const targetTopic = (presetTopic ?? topic).trim();
    const targetSubject = presetSubject ?? subject;

    if (targetTopic.length < 2) {
      setError('Please enter a topic to generate a quiz.');
      return;
    }

    setError(null);
    setLoading(true);
    setQuiz(null);
    setAnswers({});
    setCurrentIndex(0);
    setFinished(false);

    try {
      const response = await fetch('/api/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: targetTopic,
          subject: targetSubject,
          count,
          difficulty,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not generate quiz questions.');
      }

      setQuiz(data.quiz);
      setQuizMode(data.mode === 'demo' ? 'demo' : 'live');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach quiz generator right now.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOption = (optionIndex: number) => {
    if (!quiz || answers[currentIndex] !== undefined) return;
    setAnswers((prev) => ({ ...prev, [currentIndex]: optionIndex }));
  };

  const handleNextOrFinish = () => {
    if (!quiz) return;
    if (currentIndex < quiz.questions.length - 1) {
      setCurrentIndex((i) => i + 1);
      return;
    }

    const total = quiz.questions.length;
    const score = quiz.questions.reduce(
      (sum, q, idx) => sum + (answers[idx] === q.correctIndex ? 1 : 0),
      0
    );
    const percentage = total > 0 ? Math.round((score / total) * 100) : 0;

    recordQuizAttempt({
      title: quiz.title,
      topic: quiz.topic,
      subject: quiz.subject,
      difficulty: quiz.difficulty,
      score,
      total,
      percentage,
    });
    setFinished(true);
  };

  const handleRetake = () => {
    setAnswers({});
    setCurrentIndex(0);
    setFinished(false);
  };

  const currentQuestion = quiz?.questions[currentIndex];
  const selectedAnswer = answers[currentIndex];
  const isAnswered = selectedAnswer !== undefined;

  const finalScore = quiz
    ? quiz.questions.reduce((sum, q, idx) => sum + (answers[idx] === q.correctIndex ? 1 : 0), 0)
    : 0;
  const finalPct =
    quiz && quiz.questions.length > 0 ? Math.round((finalScore / quiz.questions.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Quiz Setup Card */}
      <section className="surface-card rounded-2xl p-6">
        <div className="mb-5">
          <h1 className="text-xl font-semibold text-white">AI Quiz Generator</h1>
          <p className="mt-1 text-sm text-slate-400">
            Generate multiple-choice practice questions with instant answer explanations and automatic score tracking.
          </p>
        </div>

        <form onSubmit={startQuizGeneration} className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <label htmlFor="quiz-topic" className="block text-xs font-medium text-slate-300 mb-1.5">
              Quiz Topic
            </label>
            <input
              id="quiz-topic"
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., Sorting Algorithms, Cellular Respiration..."
              className="w-full rounded-xl border border-slate-700/80 bg-slate-900/90 px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none"
            />
          </div>

          <div className="lg:col-span-3">
            <label htmlFor="quiz-subject" className="block text-xs font-medium text-slate-300 mb-1.5">
              Subject
            </label>
            <select
              id="quiz-subject"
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

          <div className="lg:col-span-1.5 sm:col-span-6 lg:col-span-1">
            <label htmlFor="quiz-count" className="block text-xs font-medium text-slate-300 mb-1.5">
              Questions
            </label>
            <select
              id="quiz-count"
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-700/80 bg-slate-900/90 px-3 py-2.5 text-sm text-slate-100 font-mono tabular-nums focus:border-indigo-400 focus:outline-none"
            >
              <option value={3}>3</option>
              <option value={5}>5</option>
              <option value={8}>8</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="quiz-difficulty" className="block text-xs font-medium text-slate-300 mb-1.5">
              Difficulty
            </label>
            <select
              id="quiz-difficulty"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full rounded-xl border border-slate-700/80 bg-slate-900/90 px-3.5 py-2.5 text-sm text-slate-100 focus:border-indigo-400 focus:outline-none"
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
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
                  <span>Building</span>
                </>
              ) : (
                <span>Generate Quiz</span>
              )}
            </button>
          </div>
        </form>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400 mr-1">Popular quiz topics:</span>
          {QUICK_QUIZ_TOPICS.map((item) => (
            <button
              key={item.topic}
              type="button"
              disabled={loading}
              onClick={() => {
                setTopic(item.topic);
                setSubject(item.subject);
                startQuizGeneration(undefined, item.topic, item.subject);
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

      {/* Active Quiz Stage or Empty/Recent State */}
      {loading ? (
        <section className="surface-card flex flex-col items-center justify-center rounded-2xl py-20 px-6 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-400" aria-hidden="true" />
          <p className="mt-4 text-base font-medium text-white">
            Crafting {count} {difficulty.toLowerCase()} multiple-choice questions...
          </p>
          <p className="mt-1 text-sm text-slate-400">
            Writing clear distractors and detailed answer explanations.
          </p>
        </section>
      ) : quiz && !finished && currentQuestion ? (
        <section className="surface-card rounded-2xl p-6 sm:p-8 space-y-6">
          {/* Quiz Header & Progress Bar */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium text-indigo-300">{quiz.subject}</span>
                <span aria-hidden="true">·</span>
                <span>{quiz.difficulty}</span>
                {quizMode === 'demo' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-amber-300">Demo Mode</span>
                  </>
                )}
              </div>
              <span className="font-mono font-medium text-slate-200 tabular-nums">
                Question {currentIndex + 1} of {quiz.questions.length}
              </span>
            </div>

            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-300"
                style={{
                  width: `${Math.round(((currentIndex + (isAnswered ? 1 : 0)) / quiz.questions.length) * 100)}%`,
                }}
              />
            </div>
          </div>

          {/* Question Stem */}
          <div>
            <h2 className="text-lg font-semibold leading-snug text-white sm:text-xl">
              {currentQuestion.question}
            </h2>
          </div>

          {/* 4 Options */}
          <div className="grid grid-cols-1 gap-3">
            {currentQuestion.options.map((opt, idx) => {
              const isSelected = selectedAnswer === idx;
              const isCorrectOption = idx === currentQuestion.correctIndex;

              let buttonStyle =
                'border-slate-700/80 bg-slate-900/75 text-slate-200 hover:border-indigo-400/60 hover:bg-slate-900';

              if (isAnswered) {
                if (isCorrectOption) {
                  buttonStyle =
                    'border-emerald-400/60 bg-emerald-500/12 text-emerald-100';
                } else if (isSelected && !isCorrectOption) {
                  buttonStyle = 'border-rose-400/60 bg-rose-500/12 text-rose-100';
                } else {
                  buttonStyle = 'border-slate-800/80 bg-slate-900/40 text-slate-500';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleSelectOption(idx)}
                  className={`flex items-start justify-between gap-4 rounded-xl border px-4 py-3.5 text-left text-sm transition-colors ${buttonStyle}`}
                >
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 font-mono text-xs font-semibold text-indigo-300">
                      {OPTION_LETTERS[idx]}.
                    </span>
                    <span className="leading-relaxed">{opt}</span>
                  </div>

                  {isAnswered && isCorrectOption && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-300 shrink-0">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      Correct
                    </span>
                  )}
                  {isAnswered && isSelected && !isCorrectOption && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-rose-300 shrink-0">
                      <XCircle className="h-4 w-4" aria-hidden="true" />
                      Your choice
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Instant Answer Explanation */}
          {isAnswered && (
            <div className="rounded-xl border border-indigo-400/25 bg-indigo-500/10 p-4 text-sm text-slate-200">
              <div className="font-semibold text-indigo-200 mb-1">
                {selectedAnswer === currentQuestion.correctIndex
                  ? 'Correct! Here is why:'
                  : `Not quite — Option ${OPTION_LETTERS[currentQuestion.correctIndex]} is correct:`}
              </div>
              <p className="leading-relaxed text-slate-300">{currentQuestion.explanation}</p>
            </div>
          )}

          {/* Footer Navigation */}
          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-slate-400">
              {isAnswered ? 'Explanation unlocked' : 'Select one option to check your answer'}
            </span>
            <button
              type="button"
              disabled={!isAnswered}
              onClick={handleNextOrFinish}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:from-indigo-400 hover:to-violet-500 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
            >
              <span>
                {currentIndex === quiz.questions.length - 1
                  ? 'Finish & View Score'
                  : 'Next Question'}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </section>
      ) : quiz && finished ? (
        /* Final Quiz Score Summary */
        <section className="space-y-6">
          <div className="surface-card rounded-2xl p-6 sm:p-8 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-medium text-indigo-300">
                Quiz Completed · Saved to Progress Dashboard
              </p>
              <h2 className="mt-1.5 text-2xl font-semibold text-white">{quiz.title}</h2>
              <p className="mt-2 text-sm text-slate-300 max-w-xl">
                {finalPct >= 80
                  ? 'Strong mastery of this topic! You are well prepared for exam-style questions.'
                  : finalPct >= 60
                  ? 'Solid foundation. Review the missed explanations below and retake once more.'
                  : 'Good warm-up! Review each explanation below or generate study notes for this topic.'}
              </p>
            </div>

            <div className="flex flex-col items-start md:items-end gap-3 shrink-0">
              <div className="text-left md:text-right">
                <div className="font-mono text-4xl font-semibold text-white tabular-nums">
                  {finalPct}%
                </div>
                <div className="font-mono text-sm text-slate-400 tabular-nums">
                  {finalScore} out of {quiz.questions.length} correct
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleRetake}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-medium text-slate-200 hover:border-indigo-400/50 hover:text-white transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Retake Quiz
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('progress')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-4 py-2 text-xs font-semibold text-white hover:from-indigo-400 hover:to-violet-500 transition-colors"
                >
                  <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
                  View Progress
                </button>
              </div>
            </div>
          </div>

          {/* Full Answer Review */}
          <div className="surface-card rounded-2xl p-6 space-y-5">
            <h3 className="text-base font-semibold text-white">Question-by-Question Review</h3>
            <div className="divide-y divide-slate-800/80">
              {quiz.questions.map((q, idx) => {
                const chosen = answers[idx];
                const correct = chosen === q.correctIndex;
                return (
                  <div key={q.id} className="py-4 first:pt-0 last:pb-0 space-y-2">
                    <div className="flex items-start justify-between gap-4">
                      <p className="text-sm font-medium text-slate-100">
                        <span className="font-mono text-indigo-300 mr-2 tabular-nums">
                          Q{idx + 1}.
                        </span>
                        {q.question}
                      </p>
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-medium shrink-0 ${
                          correct ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {correct ? (
                          <>
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                            Correct
                          </>
                        ) : (
                          <>
                            <XCircle className="h-4 w-4" aria-hidden="true" />
                            Incorrect
                          </>
                        )}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 space-y-1">
                      <div>
                        Your answer:{' '}
                        <span className={correct ? 'text-emerald-300' : 'text-rose-300'}>
                          {OPTION_LETTERS[chosen]}. {q.options[chosen]}
                        </span>
                      </div>
                      {!correct && (
                        <div>
                          Correct answer:{' '}
                          <span className="text-emerald-300">
                            {OPTION_LETTERS[q.correctIndex]}. {q.options[q.correctIndex]}
                          </span>
                        </div>
                      )}
                    </div>
                    <p className="text-xs leading-relaxed text-slate-300 pt-1">{q.explanation}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      ) : (
        /* Recent Quiz History when idle */
        <section className="surface-card rounded-2xl p-6">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
            <div className="flex items-center gap-2.5">
              <ClipboardCheck className="h-4 w-4 text-indigo-400" aria-hidden="true" />
              <h2 className="text-base font-semibold text-white">Recent Quiz History</h2>
            </div>
            <span className="font-mono text-xs text-slate-400 tabular-nums">
              {quizAttempts.length} completed
            </span>
          </div>

          {quizAttempts.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-400">
              Generate your first quiz above to test your knowledge.
            </p>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-800/80 text-xs text-slate-400">
                    <th className="py-2.5 pr-4 font-medium">Quiz Title</th>
                    <th className="py-2.5 pr-4 font-medium">Subject</th>
                    <th className="py-2.5 pr-4 font-medium">Difficulty</th>
                    <th className="py-2.5 pr-4 font-medium">Date</th>
                    <th className="py-2.5 text-right font-medium">Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {quizAttempts.slice(0, 6).map((attempt) => (
                    <tr key={attempt.id} className="hover:bg-slate-800/35 transition-colors">
                      <td className="py-3 pr-4 font-medium text-slate-100">{attempt.title}</td>
                      <td className="py-3 pr-4 text-slate-400">{attempt.subject}</td>
                      <td className="py-3 pr-4 text-slate-400">{attempt.difficulty}</td>
                      <td className="py-3 pr-4 font-mono text-xs text-slate-400 tabular-nums">
                        {attempt.completedAt}
                      </td>
                      <td className="py-3 text-right font-mono tabular-nums">
                        <span
                          className={`font-semibold ${
                            attempt.percentage >= 80
                              ? 'text-emerald-400'
                              : attempt.percentage >= 60
                              ? 'text-amber-300'
                              : 'text-rose-400'
                          }`}
                        >
                          {attempt.percentage}%
                        </span>{' '}
                        <span className="text-xs text-slate-500">
                          ({attempt.score}/{attempt.total})
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
