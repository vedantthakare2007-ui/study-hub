# AI Student Assistant

**Study Smarter, Learn Faster.**

An AI-powered full-stack web application built for college students to clarify difficult concepts, generate structured exam notes, practice with custom multiple-choice quizzes, organize daily study schedules, and monitor learning progress.

---

## Core Features

1. **Home Dashboard** — Quick overview of completed tasks, average quiz accuracy, daily study goals, saved notes, upcoming study sessions, and one-click launchers for every AI tool.
2. **AI Doubt Solver** — Multi-turn interactive academic chat interface providing plain-English intuition, numbered step-by-step explanations, worked examples, and follow-up question suggestions.
3. **AI Notes Generator** — Converts any college topic into structured Short Notes, Detailed Notes with examples, Important Exam Points, Key Terms, and Active Recall tips, with one-click Copy, Markdown export (`.md`), and "Quiz this topic" integration.
4. **AI Quiz Generator** — Generates tailored 4-option MCQ quizzes by topic, subject, difficulty, and length with instant answer checking, explanations, final score summary, and automatic progress logging.
5. **Smart Study Planner** — Schedule subjects and tasks with date, time, duration, priority, and notes; track daily study goals; filter by status, subject, or search query.
6. **Student Progress Dashboard** — Interactive Recharts analytics tracking weekly study consistency, quiz score progression, subject completion rates, and full quiz attempt logs.
7. **About Project** — Architecture summary, tech stack, folder structure, and workflow overview.

---

## Technology Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS v4, Lucide Icons, Motion, Recharts, React Markdown
- **Backend:** Node.js, Express (`server.ts`)
- **AI Engine:** Google Gemini API via `@google/genai` (`gemini-4-hydrogen`) routed exclusively through server-side endpoints
- **Persistence:** Browser `localStorage` with realistic preloaded student sample data (ready to extend with Firebase Auth & Firestore if desired)

---

## Project Folder Structure

```text
ai-student-assistant/
├── .env.example                 # Environment variable template
├── index.html                   # HTML entry point & Google Fonts
├── metadata.json                # Application metadata & capabilities
├── package.json                 # Dependencies & scripts
├── server.ts                    # Express server + /api/* routes + Vite dev/prod static serving
├── server/
│   ├── gemini.ts                # Server-side @google/genai client & structured JSON schemas
│   └── demoResponses.ts         # Clearly labelled Demo Mode sample generators
├── src/
│   ├── main.tsx                 # React entry point
│   ├── index.css                # Tailwind v4 theme tokens & prose styling
│   ├── App.tsx                  # Workspace shell & 7-page navigation
│   ├── types.ts                 # Shared TypeScript models
│   ├── context/
│   │   └── StudyContext.tsx     # Persistent state provider & /api/status sync
│   ├── data/
│   │   └── sampleData.ts        # Sample college student schedule, notes & quiz history
│   ├── components/
│   │   ├── Sidebar.tsx          # Responsive navigation sidebar & mobile drawer
│   │   ├── MarkdownRenderer.tsx # Markdown + GFM renderer for explanations
│   │   └── DemoBanner.tsx       # Transparent Demo Mode indicator
│   └── pages/
│       ├── HomeDashboard.tsx
│       ├── DoubtSolver.tsx
│       ├── NotesGenerator.tsx
│       ├── QuizGenerator.tsx
│       ├── StudyPlanner.tsx
│       ├── ProgressDashboard.tsx
│       └── AboutProject.tsx
└── README.md
```

---

## Running Locally

### 1. Prerequisites
- **Node.js** v20 or newer (`node -v`)
- **npm** v10 or newer
- A **Google Gemini API Key** from [Google AI Studio](https://aistudio.google.com/apikey) *(optional for testing — the app automatically activates a clearly labelled Demo Mode if no key is set)*.

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Create a `.env` file in the project root based on `.env.example`:
```bash
cp .env.example .env
```

Edit `.env` and add your server-side Gemini API key:
```env
GEMINI_API_KEY="your_actual_gemini_api_key"
PORT=3000
```
> **Security Note:** Never prefix `GEMINI_API_KEY` with `VITE_` and never commit `.env` to Git. All AI calls execute strictly on the Express backend.

### 4. Start the Development Server
```bash
npm run dev
```
Open **http://localhost:3000** in your browser.

### 5. Type Check & Production Build
```bash
npm run lint
npm run build
NODE_ENV=production npm start
```

---

## Deployment Instructions

### Option A: Google Cloud Run / Render / Railway (Recommended for Full-Stack)
1. Push the repository to GitHub (confirm `.env` is ignored via `.gitignore`).
2. Create a new Web Service pointing to your repository:
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `NODE_ENV=production npm start`
   - **Port:** `3000` (or platform-injected `PORT` environment variable, supported automatically by `server.ts`)
3. Add `GEMINI_API_KEY` in your hosting provider's **Environment Variables / Secrets** panel.
4. Deploy and verify `GET /api/status` returns `{ "apiKeyConfigured": true, "mode": "live" }`.

### Option B: Docker / Cloud Run Container
Use a standard `node:22-alpine` image, copy project files, run `npm ci && npm run build`, expose port `3000`, and run `NODE_ENV=production node server.ts` with `GEMINI_API_KEY` passed as a secret environment variable.
