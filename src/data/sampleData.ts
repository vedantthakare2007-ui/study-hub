import type {
  DailyGoal,
  DoubtMessage,
  QuizAttempt,
  StudyNote,
  StudyTask,
  WeeklyStudyDay,
} from '../types';

export const SUBJECT_OPTIONS = [
  'Data Structures & Algorithms',
  'Linear Algebra',
  'Operating Systems',
  'Organic Chemistry',
  'Microeconomics',
  'Physics & Mechanics',
  'Database Systems',
  'Discrete Mathematics',
];

function getRelativeDate(offsetDays: number): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const INITIAL_TASKS: StudyTask[] = [
  {
    id: 'task-1',
    title: 'Implement Dijkstra shortest path with min-heap',
    subject: 'Data Structures & Algorithms',
    date: getRelativeDate(0),
    time: '09:30',
    durationMinutes: 60,
    priority: 'High',
    completed: true,
    notes: 'Compare O((V+E) log V) vs adjacency matrix O(V²).',
  },
  {
    id: 'task-2',
    title: 'Solve 8 eigenvalue & diagonalization problems',
    subject: 'Linear Algebra',
    date: getRelativeDate(0),
    time: '14:00',
    durationMinutes: 50,
    priority: 'High',
    completed: false,
    notes: 'Focus on symmetric matrices and orthogonal eigenvectors.',
  },
  {
    id: 'task-3',
    title: 'Review CPU scheduling: Round Robin vs SJF',
    subject: 'Operating Systems',
    date: getRelativeDate(0),
    time: '17:30',
    durationMinutes: 45,
    priority: 'Medium',
    completed: false,
    notes: 'Calculate average waiting time and turnaround time.',
  },
  {
    id: 'task-4',
    title: 'Summarize SN1 vs SN2 reaction mechanisms',
    subject: 'Organic Chemistry',
    date: getRelativeDate(1),
    time: '10:00',
    durationMinutes: 45,
    priority: 'Medium',
    completed: false,
    notes: 'Highlight solvent effects and stereochemistry inversion.',
  },
  {
    id: 'task-5',
    title: 'Complete normalization practice (1NF to BCNF)',
    subject: 'Database Systems',
    date: getRelativeDate(-1),
    time: '16:00',
    durationMinutes: 60,
    priority: 'High',
    completed: true,
    notes: 'Check functional dependency closure diagrams.',
  },
  {
    id: 'task-6',
    title: 'Practice elasticity & consumer surplus graphs',
    subject: 'Microeconomics',
    date: getRelativeDate(-2),
    time: '11:30',
    durationMinutes: 40,
    priority: 'Low',
    completed: true,
    notes: 'Midterm Chapter 4 review set.',
  },
  {
    id: 'task-7',
    title: 'Read deadlock prevention and Banker’s algorithm',
    subject: 'Operating Systems',
    date: getRelativeDate(2),
    time: '15:00',
    durationMinutes: 55,
    priority: 'Medium',
    completed: false,
    notes: 'Work through safe-sequence matrix example.',
  },
];

export const INITIAL_DAILY_GOALS: DailyGoal[] = [
  {
    id: 'goal-1',
    label: 'Complete scheduled study sessions',
    target: 3,
    current: 1,
    unit: 'sessions',
    completed: false,
  },
  {
    id: 'goal-2',
    label: 'Finish active recall quiz practice',
    target: 2,
    current: 2,
    unit: 'quizzes',
    completed: true,
  },
  {
    id: 'goal-3',
    label: 'Generate & review structured notes',
    target: 2,
    current: 1,
    unit: 'topics',
    completed: false,
  },
  {
    id: 'goal-4',
    label: 'Focused deep-work study hours',
    target: 4,
    current: 3,
    unit: 'hours',
    completed: false,
  },
];

export const INITIAL_QUIZ_ATTEMPTS: QuizAttempt[] = [
  {
    id: 'quiz-1',
    title: 'Graph Algorithms & Shortest Paths',
    topic: 'Dijkstra & BFS',
    subject: 'Data Structures & Algorithms',
    difficulty: 'Medium',
    score: 5,
    total: 5,
    percentage: 100,
    completedAt: getRelativeDate(-5),
  },
  {
    id: 'quiz-2',
    title: 'Eigenvalues & Linear Transformations',
    topic: 'Eigenvalues',
    subject: 'Linear Algebra',
    difficulty: 'Hard',
    score: 4,
    total: 5,
    percentage: 80,
    completedAt: getRelativeDate(-4),
  },
  {
    id: 'quiz-3',
    title: 'Process Synchronization & Deadlocks',
    topic: 'Operating Systems',
    subject: 'Operating Systems',
    difficulty: 'Medium',
    score: 4,
    total: 5,
    percentage: 80,
    completedAt: getRelativeDate(-3),
  },
  {
    id: 'quiz-4',
    title: 'Relational Algebra & Normalization',
    topic: 'Database Normalization',
    subject: 'Database Systems',
    difficulty: 'Medium',
    score: 5,
    total: 6,
    percentage: 83,
    completedAt: getRelativeDate(-2),
  },
  {
    id: 'quiz-5',
    title: 'Nucleophilic Substitution Mechanisms',
    topic: 'SN1 & SN2 Reactions',
    subject: 'Organic Chemistry',
    difficulty: 'Hard',
    score: 4,
    total: 5,
    percentage: 80,
    completedAt: getRelativeDate(-1),
  },
];

export const INITIAL_SAVED_NOTES: StudyNote[] = [
  {
    id: 'note-1',
    title: "Dijkstra's Shortest Path Algorithm",
    topic: "Dijkstra's Algorithm",
    subject: 'Data Structures & Algorithms',
    level: 'Undergraduate',
    summary:
      "Dijkstra's algorithm finds the shortest path from a single source vertex to all other vertices in a weighted graph with non-negative edge weights using a greedy priority queue strategy.",
    shortNotes: [
      'Works exclusively on graphs with non-negative edge weights (w >= 0).',
      'Initializes source distance to 0 and all other vertices to infinity.',
      'Repeatedly extracts the unvisited vertex u with the smallest known distance via a min-heap.',
      'Relaxes every outgoing edge (u, v): if dist[u] + w(u, v) < dist[v], update dist[v].',
      'Time complexity with a binary min-heap is O((V + E) log V).',
    ],
    detailedNotes: [
      {
        heading: '1. Greedy Selection Invariant',
        content:
          'Because all edge weights are non-negative, once the vertex with the smallest tentative distance is popped from the priority queue, no longer path through other unvisited vertices can ever produce a shorter distance to it.',
        example:
          'If Node A reaches Node B in cost 2 and Node C in cost 5, popping B first guarantees 2 is final because any path via C already costs at least 5.',
      },
      {
        heading: '2. Edge Relaxation Mechanics',
        content:
          'Relaxation checks whether traveling through the newly settled vertex u gives a cheaper route to neighbor v. Maintaining a parent array alongside the distance array allows you to reconstruct the exact shortest path.',
        example:
          'Given dist[B] = 2, edge B→D = 3, and current dist[D] = 9: since 2 + 3 = 5 < 9, relax dist[D] to 5 and set parent[D] = B.',
      },
      {
        heading: '3. Limitations & Alternatives',
        content:
          'Negative edge weights break the greedy invariant because a later negative edge could reduce the distance to an already-finalized vertex. Use Bellman-Ford (O(VE)) when negative weights exist.',
        example:
          'In financial arbitrage or elevation-loss graphs with negative weights, Bellman-Ford detects negative cycles while Dijkstra may output incorrect shortest paths.',
      },
    ],
    importantPoints: [
      'Exam trap: Dijkstra fails on negative edge weights even without negative cycles.',
      'Binary heap complexity: O((V + E) log V); simple array complexity: O(V²).',
      'For unweighted graphs, standard BFS runs faster in O(V + E).',
      'Always track a visited set or skip stale priority queue entries where poppedDist > dist[u].',
    ],
    keyTerms: [
      {
        term: 'Edge Relaxation',
        definition: 'Updating the shortest known distance to a neighbor when a cheaper route is found.',
      },
      {
        term: 'Min-Priority Queue',
        definition: 'Heap structure that returns the vertex with the lowest tentative distance in O(log V).',
      },
      {
        term: 'Greedy Invariant',
        definition: 'Property ensuring each finalized vertex already holds its optimal global shortest distance.',
      },
    ],
    studyTip:
      'Draw a 5-node weighted graph and trace the distance table by hand column by column—professors almost always ask for the exact order of popped vertices.',
    createdAt: getRelativeDate(-2),
  },
  {
    id: 'note-2',
    title: 'Eigenvalues & Eigenvectors Essentials',
    topic: 'Eigenvalues and Eigenvectors',
    subject: 'Linear Algebra',
    level: 'Undergraduate',
    summary:
      'An eigenvector of a square matrix A is a non-zero vector whose direction stays unchanged under the linear transformation A, only scaling by its corresponding scalar eigenvalue λ.',
    shortNotes: [
      'Fundamental equation: A·v = λ·v where v ≠ 0.',
      'Find eigenvalues by solving the characteristic equation det(A - λI) = 0.',
      'For each λ, find eigenvectors in the null space of (A - λI).',
      'Sum of eigenvalues equals the trace of A; product of eigenvalues equals det(A).',
      'Real symmetric matrices always have real eigenvalues and orthogonal eigenvectors.',
    ],
    detailedNotes: [
      {
        heading: '1. Geometric Intuition',
        content:
          'Most vectors rotate and stretch when multiplied by a matrix A. Eigenvectors are the special invariant axes along which A acts purely as a stretch, shrink, or flip by factor λ.',
        example:
          'If λ = 3, the matrix triples the length of v along its line; if λ = -1, it reverses v without changing its length.',
      },
      {
        heading: '2. Computing Eigenpairs Step by Step',
        content:
          'Rewrite Av = λv as (A - λI)v = 0. For a non-zero solution v to exist, (A - λI) must be singular, meaning its determinant must equal zero. Solving that polynomial gives the eigenvalues.',
        example:
          'For A = [[2, 0], [0, 5]], det(A - λI) = (2 - λ)(5 - λ) = 0, giving λ₁ = 2 and λ₂ = 5 directly along the diagonal.',
      },
    ],
    importantPoints: [
      'The zero vector is never counted as an eigenvector by definition.',
      'Check arithmetic quickly using Trace(A) = Σλᵢ and det(A) = Πλᵢ.',
      'A matrix is singular (non-invertible) if and only if λ = 0 is an eigenvalue.',
      'Diagonalization A = PDP⁻¹ requires n linearly independent eigenvectors.',
    ],
    keyTerms: [
      {
        term: 'Characteristic Polynomial',
        definition: 'The polynomial p(λ) = det(A - λI) whose roots are the eigenvalues of matrix A.',
      },
      {
        term: 'Eigenspace',
        definition: 'The null space of (A - λI), containing all eigenvectors for λ plus the zero vector.',
      },
      {
        term: 'Diagonalization',
        definition: 'Factoring A = PDP⁻¹ so high powers Aᵏ simplify cleanly to PDᵏP⁻¹.',
      },
    ],
    studyTip:
      'Always verify your computed eigenvalues with the trace and determinant check before spending time row-reducing for eigenvectors.',
    createdAt: getRelativeDate(-1),
  },
];

export const INITIAL_WEEKLY_STUDY: WeeklyStudyDay[] = [
  { day: 'Mon', hours: 2.5, tasksCompleted: 3 },
  { day: 'Tue', hours: 3.2, tasksCompleted: 4 },
  { day: 'Wed', hours: 2.0, tasksCompleted: 2 },
  { day: 'Thu', hours: 4.1, tasksCompleted: 5 },
  { day: 'Fri', hours: 3.5, tasksCompleted: 4 },
  { day: 'Sat', hours: 4.6, tasksCompleted: 5 },
  { day: 'Sun', hours: 3.0, tasksCompleted: 3 },
];

export const INITIAL_DOUBT_MESSAGES: DoubtMessage[] = [
  {
    id: 'welcome-msg',
    role: 'assistant',
    subject: 'General Academics',
    timestamp: 'Just now',
    content: `Welcome to the **AI Doubt Solver**. Ask any college-level question across Computer Science, Math, Physics, Chemistry, or Economics.

I will break down every concept into:
1. **Quick Intuition** — plain-language mental model
2. **Step-by-Step Explanation** — clear logical walkthrough
3. **Worked Example** — concrete calculation, proof, or code snippet
4. **Key Takeaway** — exam-ready summary

Pick a starter prompt below or type your own academic doubt to begin.`,
    followUps: [
      'Explain Big-O time complexity with an example',
      'How do SN1 and SN2 reactions differ in organic chemistry?',
      'Walk through Bayes Theorem step by step',
    ],
  },
];
