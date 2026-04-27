# StudyBuddy AI

StudyBuddy AI is a polished Next.js + TypeScript study assistant that turns raw notes into:

- summaries
- key points
- flashcards
- quizzes

It is designed for quick deployment on Vercel and keeps the original app's core workflow while upgrading the structure, UI, and API layer.

## Stack

- Next.js App Router
- TypeScript
- React 19
- OpenAI Node SDK
- Responsive custom CSS

## Getting started

1. Install dependencies:

```bash
npm install
```

2. Create your environment file:

```bash
cp .env.example .env.local
```

3. Add your OpenAI key to `.env.local`.

4. Start the development server:

```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000)

## Environment variables

- `OPENAI_API_KEY`: required
- `OPENAI_MODEL`: optional, defaults to `gpt-4o-mini`

## Deploying to Vercel

1. Push the project to GitHub.
2. Import the repository into Vercel.
3. Add `OPENAI_API_KEY` in the Vercel project environment settings.
4. Deploy.

## Project structure

```text
app/
  api/study/route.ts
  globals.css
  layout.tsx
  page.tsx
components/
  studybuddy-app.tsx
lib/
  study-config.ts
  study-format.tsx
  types.ts
```
