import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_DAILY_GOALS,
  INITIAL_DOUBT_MESSAGES,
  INITIAL_QUIZ_ATTEMPTS,
  INITIAL_SAVED_NOTES,
  INITIAL_TASKS,
  INITIAL_WEEKLY_STUDY,
} from '../data/sampleData';
import type {
  ApiStatus,
  DailyGoal,
  DoubtMessage,
  QuizAttempt,
  StudyNote,
  StudyTask,
  WeeklyStudyDay,
} from '../types';

const STORAGE_KEY = 'ai_student_assistant_state_v1';

interface PersistedState {
  tasks: StudyTask[];
  dailyGoals: DailyGoal[];
  savedNotes: StudyNote[];
  quizAttempts: QuizAttempt[];
  doubtMessages: DoubtMessage[];
  weeklyStudy: WeeklyStudyDay[];
}

interface StudyContextValue extends PersistedState {
  apiStatus: ApiStatus;
  addTask: (task: Omit<StudyTask, 'id' | 'completed'>) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  incrementGoal: (id: string) => void;
  toggleGoal: (id: string) => void;
  addDailyGoal: (label: string, target: number, unit: string) => void;
  deleteDailyGoal: (id: string) => void;
  saveNote: (note: Omit<StudyNote, 'id' | 'createdAt'>) => StudyNote;
  deleteNote: (id: string) => void;
  recordQuizAttempt: (attempt: Omit<QuizAttempt, 'id' | 'completedAt'>) => void;
  appendDoubtMessages: (messages: DoubtMessage[]) => void;
  clearDoubtChat: () => void;
  resetSampleData: () => void;
}

const StudyContext = createContext<StudyContextValue | null>(null);

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        tasks: Array.isArray(parsed.tasks) ? parsed.tasks : INITIAL_TASKS,
        dailyGoals: Array.isArray(parsed.dailyGoals) ? parsed.dailyGoals : INITIAL_DAILY_GOALS,
        savedNotes: Array.isArray(parsed.savedNotes) ? parsed.savedNotes : INITIAL_SAVED_NOTES,
        quizAttempts: Array.isArray(parsed.quizAttempts) ? parsed.quizAttempts : INITIAL_QUIZ_ATTEMPTS,
        doubtMessages:
          Array.isArray(parsed.doubtMessages) && parsed.doubtMessages.length > 0
            ? parsed.doubtMessages
            : INITIAL_DOUBT_MESSAGES,
        weeklyStudy: Array.isArray(parsed.weeklyStudy) ? parsed.weeklyStudy : INITIAL_WEEKLY_STUDY,
      };
    }
  } catch {
    // Fallback to clean sample dataset
  }
  return {
    tasks: INITIAL_TASKS,
    dailyGoals: INITIAL_DAILY_GOALS,
    savedNotes: INITIAL_SAVED_NOTES,
    quizAttempts: INITIAL_QUIZ_ATTEMPTS,
    doubtMessages: INITIAL_DOUBT_MESSAGES,
    weeklyStudy: INITIAL_WEEKLY_STUDY,
  };
}

function getTodayIso(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function StudyProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [apiStatus, setApiStatus] = useState<ApiStatus>({
    apiKeyConfigured: true,
    mode: 'live',
    model: 'gemini-4-hydrogen',
    loading: true,
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }, [state]);

  useEffect(() => {
    let active = true;
    fetch('/api/status')
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        setApiStatus({
          apiKeyConfigured: Boolean(data.apiKeyConfigured),
          mode: data.mode === 'demo' ? 'demo' : 'live',
          model: data.model || 'gemini-4-hydrogen',
          loading: false,
        });
      })
      .catch(() => {
        if (!active) return;
        setApiStatus((prev) => ({ ...prev, loading: false }));
      });
    return () => {
      active = false;
    };
  }, []);

  const addTask = (task: Omit<StudyTask, 'id' | 'completed'>) => {
    const newTask: StudyTask = {
      ...task,
      id: `task-${Date.now()}`,
      completed: false,
    };
    setState((prev) => ({
      ...prev,
      tasks: [newTask, ...prev.tasks],
    }));
  };

  const toggleTask = (id: string) => {
    setState((prev) => {
      const target = prev.tasks.find((t) => t.id === id);
      if (!target) return prev;
      const nextCompleted = !target.completed;

      const updatedWeekly = prev.weeklyStudy.map((d, idx) => {
        if (idx === prev.weeklyStudy.length - 1) {
          const deltaHours = target.durationMinutes / 60;
          return {
            ...d,
            tasksCompleted: Math.max(0, d.tasksCompleted + (nextCompleted ? 1 : -1)),
            hours: Number(
              Math.max(0, d.hours + (nextCompleted ? deltaHours : -deltaHours)).toFixed(1)
            ),
          };
        }
        return d;
      });

      return {
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === id ? { ...t, completed: nextCompleted } : t)),
        weeklyStudy: updatedWeekly,
      };
    });
  };

  const deleteTask = (id: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== id),
    }));
  };

  const incrementGoal = (id: string) => {
    setState((prev) => ({
      ...prev,
      dailyGoals: prev.dailyGoals.map((g) => {
        if (g.id !== id) return g;
        const nextVal = g.current >= g.target ? 0 : g.current + 1;
        return {
          ...g,
          current: nextVal,
          completed: nextVal >= g.target,
        };
      }),
    }));
  };

  const toggleGoal = (id: string) => {
    setState((prev) => ({
      ...prev,
      dailyGoals: prev.dailyGoals.map((g) => {
        if (g.id !== id) return g;
        const nextDone = !g.completed;
        return {
          ...g,
          completed: nextDone,
          current: nextDone ? g.target : Math.max(0, g.target - 1),
        };
      }),
    }));
  };

  const addDailyGoal = (label: string, target: number, unit: string) => {
    const newGoal: DailyGoal = {
      id: `goal-${Date.now()}`,
      label,
      target: Math.max(1, target),
      current: 0,
      unit: unit || 'items',
      completed: false,
    };
    setState((prev) => ({
      ...prev,
      dailyGoals: [...prev.dailyGoals, newGoal],
    }));
  };

  const deleteDailyGoal = (id: string) => {
    setState((prev) => ({
      ...prev,
      dailyGoals: prev.dailyGoals.filter((g) => g.id !== id),
    }));
  };

  const saveNote = (note: Omit<StudyNote, 'id' | 'createdAt'>): StudyNote => {
    const created: StudyNote = {
      ...note,
      id: `note-${Date.now()}`,
      createdAt: getTodayIso(),
    };
    setState((prev) => ({
      ...prev,
      savedNotes: [created, ...prev.savedNotes],
    }));
    return created;
  };

  const deleteNote = (id: string) => {
    setState((prev) => ({
      ...prev,
      savedNotes: prev.savedNotes.filter((n) => n.id !== id),
    }));
  };

  const recordQuizAttempt = (attempt: Omit<QuizAttempt, 'id' | 'completedAt'>) => {
    const newAttempt: QuizAttempt = {
      ...attempt,
      id: `quiz-${Date.now()}`,
      completedAt: getTodayIso(),
    };
    setState((prev) => ({
      ...prev,
      quizAttempts: [newAttempt, ...prev.quizAttempts],
    }));
  };

  const appendDoubtMessages = (messages: DoubtMessage[]) => {
    setState((prev) => ({
      ...prev,
      doubtMessages: [...prev.doubtMessages, ...messages],
    }));
  };

  const clearDoubtChat = () => {
    setState((prev) => ({
      ...prev,
      doubtMessages: INITIAL_DOUBT_MESSAGES,
    }));
  };

  const resetSampleData = () => {
    const fresh: PersistedState = {
      tasks: INITIAL_TASKS,
      dailyGoals: INITIAL_DAILY_GOALS,
      savedNotes: INITIAL_SAVED_NOTES,
      quizAttempts: INITIAL_QUIZ_ATTEMPTS,
      doubtMessages: INITIAL_DOUBT_MESSAGES,
      weeklyStudy: INITIAL_WEEKLY_STUDY,
    };
    setState(fresh);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  };

  return (
    <StudyContext.Provider
      value={{
        ...state,
        apiStatus,
        addTask,
        toggleTask,
        deleteTask,
        incrementGoal,
        toggleGoal,
        addDailyGoal,
        deleteDailyGoal,
        saveNote,
        deleteNote,
        recordQuizAttempt,
        appendDoubtMessages,
        clearDoubtChat,
        resetSampleData,
      }}
    >
      {children}
    </StudyContext.Provider>
  );
}

export function useStudy() {
  const ctx = useContext(StudyContext);
  if (!ctx) {
    throw new Error('useStudy must be used inside a StudyProvider');
  }
  return ctx;
}
