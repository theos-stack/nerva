import OpenAI from "openai";
import { NextResponse } from "next/server";

import { studyTasks } from "@/lib/study-config";
import type { StudyTaskId } from "@/lib/types";

const SYSTEM_PROMPT = `
You are StudyBuddy AI, a sharp and supportive learning assistant.

Your job is to help students study from the notes they provide.

You support four tasks:

1. summary
- Explain the main ideas clearly and briefly.
- Use simple, revision-friendly language.

2. key_points
- Return the most important ideas as concise bullet points.
- Keep each point meaningful and non-repetitive.

3. flashcards
- Create question and answer pairs for active recall.
- Format each card as:
  Q: ...
  A: ...

4. quiz
- Generate a short quiz using multiple-choice or short-answer questions.
- Include the correct answers at the end.

General rules:
- Base the answer only on the provided notes.
- Do not invent facts.
- Keep the tone encouraging and easy to understand.
- Prefer structure over long paragraphs.
`;

const client = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

type StudyRequest = {
  task?: string;
  notes?: string;
};

export async function POST(request: Request) {
  if (!client) {
    return NextResponse.json(
      { error: "Missing OPENAI_API_KEY environment variable." },
      { status: 500 },
    );
  }

  let body: StudyRequest;

  try {
    body = (await request.json()) as StudyRequest;
  } catch {
    return NextResponse.json(
      { error: "Invalid request body. Expected JSON." },
      { status: 400 },
    );
  }

  const task = body.task as StudyTaskId | undefined;
  const notes = body.notes?.trim() ?? "";

  if (!task || !studyTasks.some((item) => item.id === task)) {
    return NextResponse.json(
      { error: "Please choose a valid study task." },
      { status: 400 },
    );
  }

  if (!notes) {
    return NextResponse.json(
      { error: "Please paste some study notes first." },
      { status: 400 },
    );
  }

  try {
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      input: [
        {
          role: "system",
          content: [{ type: "input_text", text: SYSTEM_PROMPT }],
        },
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: `Task: ${task}\n\nStudent notes:\n${notes}`,
            },
          ],
        },
      ],
      temperature: 0.4,
    });

    const answer = response.output_text?.trim();

    if (!answer) {
      return NextResponse.json(
        { error: "StudyBuddy AI could not generate a response this time." },
        { status: 502 },
      );
    }

    return NextResponse.json({ answer });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Something went wrong while contacting OpenAI.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
