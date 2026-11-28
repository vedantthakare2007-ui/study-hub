import { Menu, MessageSquareText } from 'lucide-react';
import { motion } from 'motion/react';
import { useCallback, useState } from 'react';
import { DemoBanner } from './components/DemoBanner';
import { NAV_ITEMS, Sidebar } from './components/Sidebar';
import { StudyProvider } from './context/StudyContext';
import { AboutProject } from './pages/AboutProject';
import { DoubtSolver } from './pages/DoubtSolver';
import { HomeDashboard } from './pages/HomeDashboard';
import { NotesGenerator } from './pages/NotesGenerator';
import { ProgressDashboard } from './pages/ProgressDashboard';
import { QuizGenerator } from './pages/QuizGenerator';
import { StudyPlanner } from './pages/StudyPlanner';
import type { PageId } from './types';

function AppShell() {
  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [prefilledQuiz, setPrefilledQuiz] = useState<{ topic: string; subject: string } | null>(
    null
  );

  const currentNav = NAV_ITEMS.find((item) => item.id === activePage) || NAV_ITEMS[0];

  const handleNavigateWithTopic = useCallback((page: PageId, topic: string, subject: string) => {
    if (page === 'quiz-generator') {
      setPrefilledQuiz({ topic, subject });
    }
    setActivePage(page);
  }, []);

  const handleClearQuizPrefill = useCallback(() => {
    setPrefilledQuiz(null);
  }, []);

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <HomeDashboard onNavigate={setActivePage} />;
      case 'doubt-solver':
        return <DoubtSolver />;
      case 'notes-generator':
        return <NotesGenerator onNavigateWithTopic={handleNavigateWithTopic} />;
      case 'quiz-generator':
        return (
          <QuizGenerator
            initialTopic={prefilledQuiz?.topic}
            initialSubject={prefilledQuiz?.subject}
            onClearPrefill={handleClearQuizPrefill}
            onNavigate={setActivePage}
          />
        );
      case 'study-planner':
        return <StudyPlanner />;
      case 'progress':
        return <ProgressDashboard />;
      case 'about':
        return <AboutProject onNavigate={setActivePage} />;
      default:
        return <HomeDashboard onNavigate={setActivePage} />;
    }
  };

  return (
    <div className="app-canvas flex min-h-screen text-slate-100">
      <Sidebar
        activePage={activePage}
        onSelectPage={setActivePage}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Clean Contextual Top Bar */}
        <header className="sticky top-0 z-30 flex h-15 items-center justify-between gap-4 border-b border-slate-800/80 bg-[#070B16]/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden flex h-10 w-10 items-center justify-center rounded-xl border border-slate-800 bg-slate-900/80 text-slate-300 hover:text-white transition-colors shrink-0"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-slate-500 whitespace-nowrap">Workspace</span>
              <span className="hidden sm:inline text-slate-600" aria-hidden="true">
                /
              </span>
              <span className="font-display font-semibold text-slate-100 truncate">
                {currentNav.label}
              </span>
            </div>
          </div>

          <div className="flex items-center shrink-0">
            {activePage !== 'doubt-solver' ? (
              <button
                type="button"
                onClick={() => setActivePage('doubt-solver')}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:from-indigo-400 hover:to-violet-500 whitespace-nowrap shrink-0"
              >
                <MessageSquareText className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Ask Doubt</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setActivePage('quiz-generator')}
                className="inline-flex items-center gap-2 rounded-xl border border-indigo-400/35 bg-indigo-500/15 px-3.5 py-2 text-xs font-semibold text-indigo-200 transition-colors hover:bg-indigo-500/25 whitespace-nowrap shrink-0"
              >
                <span>Practice Quiz</span>
              </button>
            )}
          </div>
        </header>

        {/* Main Workspace Content */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <DemoBanner />
          <motion.div
            key={activePage}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            {renderPage()}
          </motion.div>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <StudyProvider>
      <AppShell />
    </StudyProvider>
  );
}
