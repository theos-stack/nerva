# Nerva

Nerva is a multi-page Next.js + TypeScript learning app instead of a single long study form.

The app is organized into three focused tools:

- `Note Lab`: turn rough notes into clearer explanations, quiz prompts, flashcards, or memory hooks
- `Revision Planner`: break a subject into realistic sessions based on your deadline and available study time
- `Sprint Coach`: create one focused study session with a warm-up, focus block, recall check, and reset

## Stack

- Next.js App Router
- TypeScript
- React 19
- OpenAI Node SDK
- Service-based API routes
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

- `OPENAI_API_KEY`: optional for the Note Lab AI output
- `OPENAI_MODEL`: optional, defaults to `gpt-4o-mini`

The planner and sprint tools have server-side fallback logic, and the Note Lab also falls back gracefully if no API key is present.

## Deploying to Vercel

1. Push the project to GitHub.
2. Import the repository into Vercel.
3. Add `OPENAI_API_KEY` in the Vercel project environment settings.
4. Deploy.

## Project structure

```text
app/
  api/lab/route.ts
  api/planner/route.ts
  api/sprint/route.ts
  globals.css
  lab/page.tsx
  layout.tsx
  page.tsx
  planner/page.tsx
  sprint/page.tsx
components/
  app-shell.tsx
  home-hub.tsx
  note-lab-page.tsx
  planner-page.tsx
  render-rich-text.tsx
  sprint-page.tsx
lib/
  app-config.ts
  utils.ts
  server/
    fallbacks.ts
    openai.ts
    study-service.ts
    validators.ts
  types.ts
```
