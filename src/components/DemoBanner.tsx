import { Info } from 'lucide-react';
import { useStudy } from '../context/StudyContext';

export function DemoBanner() {
  const { apiStatus } = useStudy();

  if (apiStatus.loading || apiStatus.mode !== 'demo') {
    return null;
  }

  return (
    <div
      role="status"
      className="mb-6 flex items-start gap-3 rounded-xl border border-amber-400/25 bg-amber-500/10 px-4 py-3 text-sm text-amber-100"
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
      <p className="leading-relaxed">
        <strong className="font-semibold text-amber-200">Demo Mode Active:</strong>{' '}
        <code className="rounded bg-slate-900/80 px-1.5 py-0.5 font-mono text-xs text-amber-200">
          GEMINI_API_KEY
        </code>{' '}
        is not set on the server. AI Doubt Solver, Notes Generator, and Quiz Generator are returning clearly labelled sample responses so you can explore every workflow.
      </p>
    </div>
  );
}
