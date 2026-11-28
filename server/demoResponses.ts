import type { GeneratedNotesPayload, GeneratedQuizPayload } from './gemini.ts';

/**
 * Clearly labelled Demo Mode generators.
 * Used ONLY when GEMINI_API_KEY is not configured on the server so students
 * and reviewers can test every feature end-to-end before adding a key.
 */

export function buildDemoDoubtResponse(question: string, subject: string): {
  answer: string;
  followUps: string[];
} {
  const cleanSubject = subject || 'General Academics';
  const trimmedQ = question.trim();
  const lower = trimmedQ.toLowerCase();

  if (lower.includes('big o') || lower.includes('time complexity') || lower.includes('algorithm')) {
    return {
      answer: `### Quick Intuition
**Big-O notation** measures how an algorithm's runtime grows as the input size ($n$) becomes very large. Instead of counting exact milliseconds (which change from laptop to laptop), Big-O tracks the *growth rate*.

### Step-by-Step Explanation
1. **Identify the input size ($n$)**: For an array search, $n$ is the number of elements.
2. **Count dominant operations**: Look at loops and recursive calls that repeat as $n$ increases.
3. **Drop constants and lower-order terms**: For example, $3n^2 + 5n + 12$ simplifies to **$O(n^2)$** because $n^2$ dominates for large $n$.
4. **Compare common complexity classes** (fastest to slowest):
   - \`O(1)\` Constant — Array index lookup
   - \`O(log n)\` Logarithmic — Binary Search
   - \`O(n)\` Linear — Single loop scan
   - \`O(n log n)\` Linearithmic — Merge Sort
   - \`O(n²)\` Quadratic — Nested loops comparing every pair

### Worked Example
\`\`\`python
# Binary Search runs in O(log n)
def binary_search(arr, target):
    low, high = 0, len(arr) - 1
    while low <= high:
        mid = (low + high) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1
\`\`\`
Each step cuts the remaining search space in half. For $n = 1{,}024$ elements, it takes at most $\\log_2(1024) = 10$ comparisons instead of $1{,}024$.

### Key Takeaway
Always ask: *"If I double the input size, how many times more work does my code perform?"*`,
      followUps: [
        'What is the difference between O(n log n) and O(n²)?',
        'How do we calculate space complexity for recursion?',
        'Can you walk through Master Theorem with an example?',
      ],
    };
  }

  return {
    answer: `### Quick Intuition
You asked about **"${trimmedQ}"** in **${cleanSubject}**. Think of this concept by breaking it into its underlying rule, why that rule holds, and how to test it on a concrete problem.

### Step-by-Step Explanation
1. **Define the core principle**: Identify the key variables, definitions, or laws governing *"${trimmedQ}"*.
2. **Trace the mechanism**: Follow how changing one input directly transforms the output or state of the system.
3. **Check boundary conditions**: Notice edge cases, constraints, or assumptions required for the principle to stay valid.
4. **Connect to exam problems**: Translate word-problem phrasing into the exact formula or structured method you need.

### Worked Example
Suppose an exam question tests **${trimmedQ}**:
- **Step A (Given)**: Write down the known values and identify what is being asked.
- **Step B (Apply)**: Substitute into the primary relationship step by step without skipping algebraic or logical transitions.
- **Step C (Verify)**: Check units, signs, or complexity bounds to confirm the final result makes physical or logical sense.

> **Demo Mode Notice**: This is a structured sample response because \`GEMINI_API_KEY\` is not configured on the server. Add your Gemini API key in the environment to receive live, topic-specific AI tutoring.

### Key Takeaway
Master the core intuition first, then practice 2–3 varied problems to lock in the step-by-step pattern.`,
    followUps: [
      `Give me a harder practice problem on ${cleanSubject}`,
      'Summarize the top 3 exam mistakes to avoid here',
      'Explain this with a real-world analogy',
    ],
  };
}

export function buildDemoNotesResponse(
  topic: string,
  subject: string,
  level: string
): GeneratedNotesPayload {
  const cleanTopic = topic.trim() || 'Operating System Scheduling';
  const cleanSubject = subject || 'Computer Science';

  return {
    title: `${cleanTopic} — Study Guide (Demo Mode)`,
    subject: cleanSubject,
    summary: `${cleanTopic} is a foundational ${level.toLowerCase()} concept in ${cleanSubject}. These sample notes organize the topic into fast revision bullets, structured breakdowns, and high-yield exam points.`,
    shortNotes: [
      `Core objective: Understand how ${cleanTopic} solves key constraints within ${cleanSubject}.`,
      'Focus on input-to-output relationships and step-by-step state transitions.',
      'Memorize boundary cases, standard definitions, and comparison trade-offs.',
      'Practice drawing a quick flow diagram before writing equations or code.',
      'Connect theoretical properties directly to practical real-world applications.',
    ],
    detailedNotes: [
      {
        heading: `1. Fundamentals of ${cleanTopic}`,
        content: `Every strong understanding of ${cleanTopic} starts with its core definitions and motivation. Rather than memorizing isolated formulas, examine what problem it was created to solve and which assumptions must hold true for standard methods to apply.`,
        example: `When explaining ${cleanTopic} in a short-answer exam, begin with a one-line definition, state the primary rule, and immediately follow with a compact worked example.`,
      },
      {
        heading: '2. Core Mechanism & Workflow',
        content: `Break ${cleanTopic} into sequential stages: initialization or setup, transformation or processing, and verification of results. Identifying the bottleneck or controlling variable in the middle stage usually answers 80% of conceptual exam questions.`,
        example: `Map a 3-step trace table showing initial values, intermediate state after applying the rule, and final verified output.`,
      },
      {
        heading: '3. Trade-Offs & Practical Applications',
        content: `University exams frequently ask you to compare two competing approaches within ${cleanTopic}. Evaluate both approaches along accuracy, speed/efficiency, resource usage, and edge-case reliability.`,
        example: `Create a two-column comparison table listing advantages, limitations, and best-fit scenarios before test day.`,
      },
    ],
    importantPoints: [
      `Clearly define every symbol or term used when answering questions on ${cleanTopic}.`,
      'Double-check assumptions and constraints—exam distractors often violate one key condition.',
      'Always show intermediate steps to secure partial credit and prevent careless slips.',
      'Review comparative advantages against closely related topics in the syllabus.',
      'Demo Mode active: Connect GEMINI_API_KEY on the server for custom AI-generated notes on any topic.',
    ],
    keyTerms: [
      {
        term: cleanTopic,
        definition: `The central concept under study in ${cleanSubject}, covering its governing rules and applications.`,
      },
      {
        term: 'Boundary Condition',
        definition: 'An extreme or edge input value where standard behavior must be checked carefully.',
      },
      {
        term: 'Active Recall',
        definition: 'Testing yourself from memory instead of passively re-reading notes to strengthen retention.',
      },
      {
        term: 'Trade-Off Analysis',
        definition: 'Evaluating competing designs across efficiency, simplicity, and accuracy.',
      },
    ],
    studyTip: `Close these notes after reading and spend 90 seconds writing the 3 main ideas of ${cleanTopic} on a blank sheet from memory, then check what you missed.`,
  };
}

export function buildDemoQuizResponse(
  topic: string,
  subject: string,
  count: number,
  difficulty: string
): GeneratedQuizPayload {
  const cleanTopic = topic.trim() || 'Data Structures & Algorithms';
  const cleanSubject = subject || 'Computer Science';
  const safeCount = Math.min(Math.max(Number(count) || 5, 3), 10);

  const bank = [
    {
      id: 'demo-1',
      question: `When studying "${cleanTopic}" in ${cleanSubject}, what is the most effective first step to analyze a complex problem?`,
      options: [
        'Identify the given constraints, definitions, and target output before applying formulas',
        'Guess the final numerical result and work backward randomly',
        'Skip edge cases because exams rarely test boundary conditions',
        'Memorize one single example verbatim without understanding the mechanism',
      ],
      correctIndex: 0,
      explanation:
        'Mapping known constraints, definitions, and the exact target output prevents misapplying theorems or formulas.',
    },
    {
      id: 'demo-2',
      question: `Which study strategy produces the strongest long-term exam retention for "${cleanTopic}"?`,
      options: [
        'Highlighting every sentence in the textbook chapter',
        'Re-reading lecture slides passively three times in one night',
        'Active recall combined with spaced practice quizzes',
        'Copying definitions word-for-word without solving examples',
      ],
      correctIndex: 2,
      explanation:
        'Cognitive science consistently shows that retrieving answers from memory (active recall) over spaced intervals outperforms passive re-reading.',
    },
    {
      id: 'demo-3',
      question: `In a ${difficulty.toLowerCase()}-level problem on "${cleanTopic}", why is checking boundary or edge cases essential?`,
      options: [
        'It makes the solution look longer without affecting correctness',
        'Assumptions that work for typical cases often break at extremes or zero/empty inputs',
        'Boundary cases only matter in humanities essays',
        'Edge cases automatically eliminate the need to verify units',
      ],
      correctIndex: 1,
      explanation:
        'Many formulas and algorithms rely on specific preconditions; checking edge cases verifies that your method stays valid everywhere.',
    },
    {
      id: 'demo-4',
      question: `How does comparing two competing methods in "${cleanTopic}" deepen conceptual mastery?`,
      options: [
        'It highlights the exact trade-offs in efficiency, accuracy, and assumptions',
        'It guarantees both methods produce identical results in every scenario',
        'It removes the need to understand underlying definitions',
        'It replaces worked examples entirely',
      ],
      correctIndex: 0,
      explanation:
        'Comparative trade-off analysis clarifies when to select one method over another—a favorite university exam prompt.',
    },
    {
      id: 'demo-5',
      question: `After finishing a worked example on "${cleanTopic}", what should you verify last?`,
      options: [
        'That the answer uses the rarest vocabulary possible',
        'That units, signs, scale, and logical reasonableness match the original question',
        'That all intermediate steps have been erased',
        'That the result matches the previous unrelated question',
      ],
      correctIndex: 1,
      explanation:
        'A quick sanity check on units, signs, and magnitude catches the majority of avoidable calculation errors.',
    },
    {
      id: 'demo-6',
      question: `Why do structured short notes complement detailed notes when preparing for "${cleanTopic}"?`,
      options: [
        'Short notes trigger rapid recall of deeper mechanisms during final review',
        'Short notes replace textbooks completely from day one',
        'Detailed notes are never useful for problem solving',
        'Short notes prevent you from practicing quizzes',
      ],
      correctIndex: 0,
      explanation:
        'Detailed notes build initial understanding, while concise short notes serve as fast retrieval cues before exams.',
    },
  ];

  return {
    title: `${cleanTopic} — Practice Quiz (Demo Mode)`,
    topic: cleanTopic,
    subject: cleanSubject,
    difficulty: difficulty || 'Medium',
    questions: bank.slice(0, safeCount),
  };
}
