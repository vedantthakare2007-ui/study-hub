import {
  BarChart3,
  BookOpenText,
  CalendarClock,
  ClipboardCheck,
  GraduationCap,
  LayoutDashboard,
  MessageSquareText,
  X,
} from 'lucide-react';
import { useState } from 'react';
import type { PageId } from '../types';

export interface NavItem {
  id: PageId;
  label: string;
  shortLabel: string;
  icon: typeof LayoutDashboard;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Home Dashboard', shortLabel: 'Dashboard', icon: LayoutDashboard },
  { id: 'doubt-solver', label: 'AI Doubt Solver', shortLabel: 'Doubt Solver', icon: MessageSquareText },
  { id: 'notes-generator', label: 'Notes Generator', shortLabel: 'Notes', icon: BookOpenText },
  { id: 'quiz-generator', label: 'Quiz Generator', shortLabel: 'Quizzes', icon: ClipboardCheck },
  { id: 'study-planner', label: 'Study Planner', shortLabel: 'Planner', icon: CalendarClock },
  { id: 'progress', label: 'Progress Dashboard', shortLabel: 'Progress', icon: BarChart3 },
  { id: 'about', label: 'About Project', shortLabel: 'About', icon: GraduationCap },
];

interface SidebarProps {
  activePage: PageId;
  onSelectPage: (page: PageId) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const AVATAR_URL = '/src/assets/images/avatar_student_profile_1795854311914.jpg';

export function Sidebar({ activePage, onSelectPage, mobileOpen, onCloseMobile }: SidebarProps) {
  const [avatarFailed, setAvatarFailed] = useState(false);

  const handleNavigate = (page: PageId) => {
    onSelectPage(page);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0A1022] border-r border-slate-800/80">
      {/* Brand block */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-slate-800/70">
        <button
          type="button"
          onClick={() => handleNavigate('dashboard')}
          className="flex items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400 rounded-lg"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-sm shadow-indigo-950/60">
            <GraduationCap className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="font-display text-[15px] font-semibold tracking-tight text-slate-50 truncate">
              AI Student Assistant
            </div>
            <div className="text-xs text-slate-400 truncate">Study Smarter, Learn Faster.</div>
          </div>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800/80 hover:text-slate-100 transition-colors"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation list */}
      <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`group flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-gradient-to-r from-indigo-600/90 to-violet-600/85 text-white shadow-sm shadow-indigo-950/60'
                      : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 transition-colors ${
                      isActive ? 'text-white' : 'text-slate-400 group-hover:text-indigo-300'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Student Profile Footer */}
      <div className="border-t border-slate-800/70 p-4">
        <div className="flex items-center gap-3 rounded-xl bg-slate-900/70 px-3 py-2.5 border border-slate-800/80">
          {avatarFailed ? (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 text-sm font-semibold text-indigo-200 border border-indigo-400/25">
              MC
            </div>
          ) : (
            <img
              src={AVATAR_URL}
              alt="Maya Chen student profile portrait"
              referrerPolicy="no-referrer"
              onError={() => setAvatarFailed(true)}
              className="h-10 w-10 shrink-0 rounded-full object-cover border border-slate-700/80"
            />
          )}
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold text-slate-100 truncate">Maya Chen</div>
            <div className="text-xs text-slate-400 truncate">B.S. Computer Science · Year 2</div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0">{sidebarContent}</aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 w-72 max-w-[85vw] h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
