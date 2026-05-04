import { brand } from "@/lib/brand";
import {
  buildLabFallback,
  buildPlannerFallback,
  buildSprintFallback,
  validatePlannerPlanShape,
  validateSprintPlanShape,
} from "@/lib/server/fallbacks";
import { extractJsonPayload } from "@/lib/server/json";
import { getOpenAIClient } from "@/lib/server/openai";
import type { NoteModeId, PlannerPlan, SprintEnergy, SprintPlan } from "@/lib/types";

type LabInput = {
  mode: NoteModeId;
  notes: string;
  objective: string;
};

type PlannerInput = {
  goalDate: string;
  minutesPerSession: number;
  sessionsPerWeek: number;
  subject: string;
  topics: string;
};

type SprintInput = {
  distractions: string;
  duration: number;
  energy: SprintEnergy;
  goal: string;
};

function buildLabPrompt(input: LabInput) {
  return `You are ${brand.name} inside a Note Lab.

Task mode: ${input.mode}
Student objective: ${input.objective || "General revision support"}

Use the student's notes below and return a compact study output with markdown-style section headings using "## ".
Prefer short sections and bullet lists.
Do not invent information outside the notes.

Student notes:
${input.notes}`;
}

export async function generateLabResult(input: LabInput) {
  const client = getOpenAIClient();

  if (!client) {
    return buildLabFallback(input);
  }

  try {
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      input: buildLabPrompt(input),
      temperature: 0.45,
    });

    const answer = response.output_text?.trim();
    return answer || buildLabFallback(input);
  } catch {
    return buildLabFallback(input);
  }
}

export async function generatePlannerResult(input: PlannerInput) {
  const client = getOpenAIClient();

  if (!client) {
    return buildPlannerFallback(input);
  }

  const prompt = `You are ${brand.name}, a professional academic coach.

Create a thoughtful, high-quality study plan in JSON only.
The plan should feel premium, strategic, realistic, and specific.
Do not return markdown. Do not wrap the JSON in prose.

Return an object with this exact shape:
{
  "overview": string,
  "strategy": string,
  "sessions": [
    {
      "label": string,
      "focus": string,
      "task": string,
      "checkpoint": string
    }
  ],
  "tips": [string, string, string],
  "watchouts": [string, string, string]
}

Requirements:
- Build a sequence that uses the student's deadline, sessions per week, and minutes per session.
- Make each session purposeful, not generic.
- Spread hard topics intelligently and mention retrieval practice.
- Keep the wording clear, polished, and practical.
- Output between 4 and 8 sessions depending on the topic list.

Student input:
Subject: ${input.subject}
Topics:
${input.topics}
Target date: ${input.goalDate}
Sessions per week: ${input.sessionsPerWeek}
Minutes per session: ${input.minutesPerSession}`;

  try {
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      input: prompt,
      temperature: 0.7,
    });

    const parsed = extractJsonPayload<PlannerPlan>(response.output_text || "");

    if (parsed && validatePlannerPlanShape(parsed)) {
      return parsed;
    }
  } catch {
    // Fall through to the structured fallback.
  }

  return buildPlannerFallback(input);
}

export async function generateSprintResult(input: SprintInput) {
  const client = getOpenAIClient();

  if (!client) {
    return buildSprintFallback(input);
  }

  const prompt = `You are ${brand.name}, a wise and practical study performance coach.

Create a focused study sprint in JSON only.
Do not return markdown. Do not wrap the JSON in prose.

Return an object with this exact shape:
{
  "headline": string,
  "coachNote": string,
  "stages": [
    {
      "label": string,
      "minutes": number,
      "instruction": string
    }
  ],
  "winCondition": string,
  "resetCue": string,
  "frictionGuard": [string, string, string]
}

Requirements:
- Tailor the sprint to the exact study goal and current energy level.
- Make the advice feel expert, calm, and premium, not obvious or generic.
- Use 4 stages with minutes that add up to the total duration.
- Help the student reduce distractions and end with a clear next step.

Student input:
Goal: ${input.goal}
Duration: ${input.duration} minutes
Energy: ${input.energy}
Distractions: ${input.distractions || "Not specified"}`;

  try {
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      input: prompt,
      temperature: 0.75,
    });

    const parsed = extractJsonPayload<SprintPlan>(response.output_text || "");

    if (parsed && validateSprintPlanShape(parsed)) {
      return parsed;
    }
  } catch {
    // Fall through to the structured fallback.
  }

  return buildSprintFallback(input);
}
