import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  GEMINI_MODEL,
  generatePracticeQuiz,
  generateStudyNotes,
  isGeminiConfigured,
  solveAcademicDoubt,
  type ChatHistoryItem,
} from './server/gemini.ts';
import {
  buildDemoDoubtResponse,
  buildDemoNotesResponse,
  buildDemoQuizResponse,
} from './server/demoResponses.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function formatGeminiError(err: unknown): { status: number; message: string } {
  const errorObj = err as { status?: number; message?: string };
  let status = typeof errorObj?.status === 'number' ? errorObj.status : 500;
  let rawMessage = errorObj?.message || 'An unexpected error occurred while contacting Gemini AI.';

  // Unwrap nested JSON error strings returned by the SDK
  if (rawMessage.trim().startsWith('{')) {
    try {
      const parsed = JSON.parse(rawMessage) as {
        error?: { code?: number; message?: string; status?: string };
      };
      if (parsed?.error?.code) status = parsed.error.code;
      if (parsed?.error?.message) rawMessage = parsed.error.message;
    } catch {
      // Keep original string if not valid JSON
    }
  }

  if (
    status === 400 ||
    status === 403 ||
    rawMessage.includes('API_KEY_INVALID') ||
    rawMessage.includes('PERMISSION_DENIED')
  ) {
    return {
      status: 403,
      message: 'Gemini API authentication failed. Please verify your GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'Gemini API rate limit or quota exceeded. Please wait a moment and try again.',
    };
  }
  if (status === 503 || rawMessage.includes('UNAVAILABLE') || rawMessage.includes('high demand')) {
    return {
      status: 503,
      message: 'Gemini AI is experiencing brief high demand. Please wait a few seconds and try again.',
    };
  }
  return {
    status: status >= 400 && status < 600 ? status : 500,
    message: rawMessage,
  };
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '1mb' }));

  // Health & API configuration status (never exposes key value)
  app.get('/api/status', (_req, res) => {
    const apiKeyConfigured = isGeminiConfigured();
    res.json({
      apiKeyConfigured,
      mode: apiKeyConfigured ? 'live' : 'demo',
      model: GEMINI_MODEL,
    });
  });

  // 1. AI Doubt Solver endpoint
  app.post('/api/doubt', async (req, res) => {
    const { question, subject = 'General Academics', history = [] } = req.body ?? {};

    if (typeof question !== 'string' || question.trim().length < 3) {
      res.status(400).json({ error: 'Please enter a clear academic question (at least 3 characters).' });
      return;
    }

    if (question.length > 2500) {
      res.status(400).json({ error: 'Question is too long. Please keep it under 2,500 characters.' });
      return;
    }

    const sanitizedHistory: ChatHistoryItem[] = Array.isArray(history)
      ? history
          .filter(
            (item): item is ChatHistoryItem =>
              item &&
              (item.role === 'user' || item.role === 'assistant') &&
              typeof item.content === 'string'
          )
          .slice(-8)
      : [];

    if (!isGeminiConfigured()) {
      const demo = buildDemoDoubtResponse(question, String(subject));
      res.json({ ...demo, mode: 'demo' });
      return;
    }

    try {
      const result = await solveAcademicDoubt(question.trim(), String(subject), sanitizedHistory);
      res.json({ ...result, mode: 'live' });
    } catch (err) {
      console.error('[API /api/doubt] Error:', err);
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // 2. AI Notes Generator endpoint
  app.post('/api/notes', async (req, res) => {
    const { topic, subject = 'Computer Science', level = 'Undergraduate' } = req.body ?? {};

    if (typeof topic !== 'string' || topic.trim().length < 2) {
      res.status(400).json({ error: 'Please enter a valid topic name (at least 2 characters).' });
      return;
    }

    if (topic.length > 300) {
      res.status(400).json({ error: 'Topic name must be under 300 characters.' });
      return;
    }

    if (!isGeminiConfigured()) {
      const demo = buildDemoNotesResponse(topic, String(subject), String(level));
      res.json({ notes: demo, mode: 'demo' });
      return;
    }

    try {
      const notes = await generateStudyNotes(topic.trim(), String(subject), String(level));
      res.json({ notes, mode: 'live' });
    } catch (err) {
      console.error('[API /api/notes] Error:', err);
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // 3. AI Quiz Generator endpoint
  app.post('/api/quiz', async (req, res) => {
    const {
      topic,
      subject = 'Computer Science',
      count = 5,
      difficulty = 'Medium',
    } = req.body ?? {};

    if (typeof topic !== 'string' || topic.trim().length < 2) {
      res.status(400).json({ error: 'Please enter a topic for your quiz.' });
      return;
    }

    const questionCount = Math.min(Math.max(Number(count) || 5, 3), 10);

    if (!isGeminiConfigured()) {
      const demo = buildDemoQuizResponse(topic, String(subject), questionCount, String(difficulty));
      res.json({ quiz: demo, mode: 'demo' });
      return;
    }

    try {
      const quiz = await generatePracticeQuiz(
        topic.trim(),
        String(subject),
        questionCount,
        String(difficulty)
      );
      res.json({ quiz, mode: 'live' });
    } catch (err) {
      console.error('[API /api/quiz] Error:', err);
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Mount Vite middleware in development, or serve static dist/ in production
  const distDir = path.resolve(__dirname, 'dist');
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(distDir);

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    const statusLabel = isGeminiConfigured() ? 'Live Gemini API' : 'Demo Mode (no GEMINI_API_KEY set)';
    console.log(`AI Student Assistant server running on http://0.0.0.0:${PORT} [${statusLabel}]`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
