import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

export const GEMINI_MODEL = 'gemini-4-hydrogen';

export function isGeminiConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) return false;
  if (key === 'MY_GEMINI_API_KEY' || key === 'your_gemini_api_key_here') return false;
  return key.length > 10;
}

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function withRetry<T>(operation: () => Promise<T>, maxAttempts = 3): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await operation();
    } catch (err: unknown) {
      lastError = err;
      const status = (err as { status?: number })?.status;
      // Do not retry client auth/validation errors (400, 401, 403, 404)
      if (status && status >= 400 && status < 500 && status !== 429) {
        throw err;
      }
      if (attempt < maxAttempts) {
        const delayMs = 900 * Math.pow(2, attempt - 1);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
  }
  throw lastError;
}

export interface ChatHistoryItem {
  role: 'user' | 'assistant';
  content: string;
}

export interface GeneratedNotesPayload {
  title: string;
  subject: string;
  summary: string;
  shortNotes: string[];
  detailedNotes: Array<{
    heading: string;
    content: string;
    example?: string;
  }>;
  importantPoints: string[];
  keyTerms: Array<{
    term: string;
    definition: string;
  }>;
  studyTip: string;
}

export interface GeneratedQuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface GeneratedQuizPayload {
  title: string;
  topic: string;
  subject: string;
  difficulty: string;
  questions: GeneratedQuizQuestion[];
}

export async function solveAcademicDoubt(
  question: string,
  subject: string,
  history: ChatHistoryItem[] = []
): Promise<{ answer: string; followUps: string[] }> {
  const ai = getClient();

  const recentHistory = history.slice(-6).map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  const promptText = `Subject context: ${subject || 'General College Academics'}\nStudent question: ${question}`;

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: [
        ...recentHistory,
        {
          role: 'user',
          parts: [{ text: promptText }],
        },
      ],
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        systemInstruction: `You are an encouraging, crystal-clear university tutor in "AI Student Assistant".
Your goal is to help college students deeply understand difficult academic topics.
Always respond in well-structured JSON with two fields:
1. "answer": A clear Markdown explanation following this structure:
   - **Quick Intuition**: 2-3 simple sentences explaining the core idea in plain English.
   - **Step-by-Step Explanation**: Numbered steps breaking down the concept or derivation cleanly.
   - **Worked Example**: A concrete numerical, real-world, or code example showing the concept in action.
   - **Key Takeaway**: A concise exam-ready summary sentence.
2. "followUps": An array of exactly 3 short, thoughtful follow-up questions the student could ask next (each under 12 words).
Use student-friendly language, clean Markdown formatting, and code blocks or clear equation notation where helpful.`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            answer: {
              type: Type.STRING,
              description: 'Full step-by-step explanation with worked examples in clean Markdown.',
            },
            followUps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Three concise follow-up questions for the student.',
            },
          },
          required: ['answer', 'followUps'],
        },
      },
    })
  );

  const rawText = (response.text ?? '').trim();
  const parsed = JSON.parse(rawText) as { answer?: string; followUps?: string[] };

  return {
    answer: parsed.answer || 'I could not generate an explanation for that question. Please try rephrasing it.',
    followUps: Array.isArray(parsed.followUps) ? parsed.followUps.slice(0, 3) : [],
  };
}

export async function generateStudyNotes(
  topic: string,
  subject: string,
  level: string
): Promise<GeneratedNotesPayload> {
  const ai = getClient();

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: `Generate comprehensive college study notes for the topic: "${topic}" (Subject: ${subject || 'General'}, Depth Level: ${level || 'Undergraduate'}).`,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        systemInstruction: `You are an expert academic note-taker creating student-friendly study guides for college students.
Return structured JSON containing:
- title: Clean title for the study guide.
- subject: The academic subject.
- summary: A 2-3 sentence high-level overview in simple language.
- shortNotes: 5 to 7 concise, scannable bullet points ideal for 5-minute revision before an exam.
- detailedNotes: 3 to 4 structured sections, each with a clear heading, thorough yet accessible paragraph explanation, and a concrete example.
- importantPoints: 5 high-yield exam points, formulas, or common pitfalls to remember.
- keyTerms: 4 to 6 essential definitions (term + crisp definition).
- studyTip: One practical memory or active-recall tip tailored to this topic.`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            subject: { type: Type.STRING },
            summary: { type: Type.STRING },
            shortNotes: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            detailedNotes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  heading: { type: Type.STRING },
                  content: { type: Type.STRING },
                  example: { type: Type.STRING },
                },
                required: ['heading', 'content'],
              },
            },
            importantPoints: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            keyTerms: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  term: { type: Type.STRING },
                  definition: { type: Type.STRING },
                },
                required: ['term', 'definition'],
              },
            },
            studyTip: { type: Type.STRING },
          },
          required: [
            'title',
            'subject',
            'summary',
            'shortNotes',
            'detailedNotes',
            'importantPoints',
            'keyTerms',
            'studyTip',
          ],
        },
      },
    })
  );

  const rawText = (response.text ?? '').trim();
  const parsed = JSON.parse(rawText) as GeneratedNotesPayload;
  return {
    ...parsed,
    subject: parsed.subject || subject || 'General Studies',
  };
}

export async function generatePracticeQuiz(
  topic: string,
  subject: string,
  count: number,
  difficulty: string
): Promise<GeneratedQuizPayload> {
  const ai = getClient();
  const safeCount = Math.min(Math.max(Number(count) || 5, 3), 10);

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: `Create a ${safeCount}-question multiple-choice quiz on "${topic}" (Subject: ${subject || 'General'}, Difficulty: ${difficulty || 'Medium'}).`,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        systemInstruction: `You are a university professor designing fair, high-signal multiple-choice exam practice questions.
Every question MUST have:
- A clear, unambiguous question stem.
- Exactly 4 distinct answer options (no "A)" prefixes inside option strings).
- correctIndex: integer 0, 1, 2, or 3 corresponding to the single right answer.
- explanation: A concise, student-friendly explanation of why the correct option is right and why common distractors are wrong.
Avoid trick questions; test genuine conceptual understanding and application.`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            topic: { type: Type.STRING },
            subject: { type: Type.STRING },
            difficulty: { type: Type.STRING },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  question: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  correctIndex: { type: Type.INTEGER },
                  explanation: { type: Type.STRING },
                },
                required: ['id', 'question', 'options', 'correctIndex', 'explanation'],
              },
            },
          },
          required: ['title', 'topic', 'subject', 'difficulty', 'questions'],
        },
      },
    })
  );

  const rawText = (response.text ?? '').trim();
  const parsed = JSON.parse(rawText) as GeneratedQuizPayload;

  const normalizedQuestions = (parsed.questions || []).slice(0, safeCount).map((q, idx) => {
    const opts = Array.isArray(q.options) ? q.options.slice(0, 4) : [];
    while (opts.length < 4) {
      opts.push(`Option ${opts.length + 1}`);
    }
    const validIndex =
      typeof q.correctIndex === 'number' && q.correctIndex >= 0 && q.correctIndex < 4
        ? q.correctIndex
        : 0;
    return {
      id: q.id || `q-${idx + 1}`,
      question: q.question,
      options: opts,
      correctIndex: validIndex,
      explanation: q.explanation,
    };
  });

  return {
    title: parsed.title || `${topic} Practice Quiz`,
    topic: parsed.topic || topic,
    subject: parsed.subject || subject || 'General Studies',
    difficulty: parsed.difficulty || difficulty || 'Medium',
    questions: normalizedQuestions,
  };
}
