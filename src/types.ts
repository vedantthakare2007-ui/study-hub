export type PageId =
  | 'dashboard'
  | 'doubt-solver'
  | 'notes-generator'
  | 'quiz-generator'
  | 'study-planner'
  | 'progress'
  | 'about';

export interface ApiStatus {
  apiKeyConfigured: boolean;
  mode: 'live' | 'demo';
  model: string;
  loading: boolean;
}

export interface DoubtMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  subject?: string;
  timestamp: string;
  followUps?: string[];
  mode?: 'live' | 'demo';
}

export interface DetailedNoteSection {
  heading: string;
  content: string;
  example?: string;
}

export interface KeyTermItem {
  term: string;
  definition: string;
}

export interface StudyNote {
  id: string;
  title: string;
  topic: string;
  subject: string;
  level: string;
  summary: string;
  shortNotes: string[];
  detailedNotes: DetailedNoteSection[];
  importantPoints: string[];
  keyTerms: KeyTermItem[];
  studyTip: string;
  createdAt: string;
  mode?: 'live' | 'demo';
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuizPayload {
  title: string;
  topic: string;
  subject: string;
  difficulty: string;
  questions: QuizQuestion[];
}

export interface QuizAttempt {
  id: string;
  title: string;
  topic: string;
  subject: string;
  difficulty: string;
  score: number;
  total: number;
  percentage: number;
  completedAt: string;
}

export type TaskPriority = 'High' | 'Medium' | 'Low';

export interface StudyTask {
  id: string;
  title: string;
  subject: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  durationMinutes: number;
  priority: TaskPriority;
  completed: boolean;
  notes?: string;
}

export interface DailyGoal {
  id: string;
  label: string;
  target: number;
  current: number;
  unit: string;
  completed: boolean;
}

export interface WeeklyStudyDay {
  day: string;
  hours: number;
  tasksCompleted: number;
}
