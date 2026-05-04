import { noteModes } from "@/lib/app-config";
import { toSentences, toTopicList } from "@/lib/utils";
import type {
  NoteModeId,
  PlannerPlan,
  PlannerSession,
  SprintEnergy,
  SprintPlan,
  SprintStage,
} from "@/lib/types";

type PlannerFallbackInput = {
  goalDate: string;
  minutesPerSession: number;
  sessionsPerWeek: number;
  subject: string;
  topics: string;
};

type SprintFallbackInput = {
  distractions: string;
  duration: number;
  energy: SprintEnergy;
  goal: string;
};

export function buildLabFallback(input: {
  mode: NoteModeId;
  notes: string;
  objective: string;
}) {
  const sentences = toSentences(input.notes);
  const first = sentences[0] ?? input.notes.trim();
  const second = sentences[1] ?? first;
  const third = sentences[2] ?? second;
  const modeLabel = noteModes.find((item) => item.id === input.mode)?.label ?? "Note Lab";
  const objectiveLine = input.objective
    ? `Keep the output aligned with this target: ${input.objective}.`
    : "Use this as a general revision output.";

  switch (input.mode) {
    case "decode":
      return `## Core idea
${first}

## Why it matters
- ${second}
- ${third}
- ${objectiveLine}

## How to revise it
- Explain the topic aloud in your own words.
- Turn each sentence into a short example or definition check.`;
    case "quiz_me":
      return `## Quick test
- What is the main idea described in the notes?
- Which detail best explains how the idea works?
- What would happen if one of the main conditions changed?

## Answer guide
- Start from: ${first}
- Use this support point: ${second}
- Finish with this reminder: ${objectiveLine}`;
    case "flashcards_plus":
      return `## Flashcards
- Q: What is the central concept? A: ${first}
- Q: What supporting detail should you remember? A: ${second}
- Q: What extra detail helps for revision? A: ${third}

## Study tip
- ${objectiveLine}`;
    case "memory_hooks":
      return `## Memory hooks
- Turn the topic into a three-part phrase using the main ideas: ${first}
- Link the process clue to this line: ${second}
- Use a tiny mental picture for this detail: ${third}

## Recall line
- ${modeLabel}: remember the topic, the mechanism, and the outcome in that order.`;
    default:
      return input.notes;
  }
}

export function buildPlannerFallback(input: PlannerFallbackInput): PlannerPlan {
  const topics = toTopicList(input.topics);
  const sessions: PlannerSession[] = topics.map((topic, index) => ({
    checkpoint: `Finish by writing a three-line recap, then answer one retrieval question on ${topic} without checking your notes.`,
    focus: topic,
    label: `Session ${index + 1}`,
    task: `Use ${input.minutesPerSession} minutes for ${topic}. Open with a short scan, move into active recall, and close by correcting the weakest gap before you stop.`,
  }));

  return {
    overview: `Use this ${input.subject} plan to move from exposure to recall before ${input.goalDate}. The goal is not to reread everything, but to turn each topic into something you can explain and retrieve under pressure.`,
    sessions,
    strategy:
      "Front-load the hardest or most foundational topics first, then alternate between content-heavy sessions and recall-heavy sessions so the revision keeps compounding instead of staying passive.",
    tips: [
      "Begin each session by recalling the last topic from memory before opening your notes.",
      "After every second session, run a mixed self-test using two old topics and one current topic together.",
      "If time gets tight, protect the recall step first and shorten the reading step second.",
    ],
    watchouts: [
      "Do not let one difficult topic consume an entire week; cap it and return with a fresh session.",
      "Avoid saving all practice questions for the end, because that hides weak retention until it is too late.",
      "If a topic feels familiar but not retrievable, treat it as unfinished rather than done.",
    ],
  };
}

export function buildSprintFallback(input: SprintFallbackInput): SprintPlan {
  const warmupMinutes = input.energy === "low" ? 8 : input.energy === "high" ? 4 : 6;
  const recallMinutes = Math.max(6, Math.round(input.duration * 0.22));
  const resetMinutes = 5;
  const focusMinutes = Math.max(12, input.duration - warmupMinutes - recallMinutes - resetMinutes);

  const stages: SprintStage[] = [
    {
      instruction: `Open only the material needed for this one goal: ${input.goal}. Write a finish line in one sentence and remove this friction first: ${input.distractions || "switching context too often"}.`,
      label: "Settle in",
      minutes: warmupMinutes,
    },
    {
      instruction:
        "Work through the hardest idea first while your attention is clean. Read briefly, then immediately turn what you saw into your own words, a diagram, or a worked example.",
      label: "Primary focus",
      minutes: focusMinutes,
    },
    {
      instruction:
        "Close the source material and retrieve from memory. Speak, write, or sketch the key points until you notice the exact gap rather than a vague feeling of uncertainty.",
      label: "Recall pressure",
      minutes: recallMinutes,
    },
    {
      instruction:
        "Write the next best action for the following session and one mistake you should not repeat. End while the plan is still clear.",
      label: "Reset",
      minutes: resetMinutes,
    },
  ];

  return {
    coachNote: `This sprint should feel deliberate, not crowded. Because your current energy is ${input.energy}, the session should favor one sharp learning target over trying to complete everything at once.`,
    frictionGuard: [
      `Silence or move away the biggest distraction first: ${input.distractions || "unplanned interruptions"}.`,
      "Do not keep extra tabs, chats, or reference windows open unless they directly support the current goal.",
      "If you get stuck for more than three minutes, switch from reading to explaining the topic aloud from memory.",
    ],
    headline: `Use this ${input.duration}-minute sprint as a guided session built around one meaningful win, not a vague attempt to study longer.`,
    resetCue:
      "Before you leave, capture the exact next starting point for tomorrow so you do not waste your first five minutes reorienting.",
    stages,
    winCondition:
      "By the end of the sprint, you should be able to explain the goal topic clearly without leaning on the source material for every line.",
  };
}

export function validatePlannerPlanShape(value: unknown): value is PlannerPlan {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const plan = value as Record<string, unknown>;

  return (
    typeof plan.overview === "string" &&
    typeof plan.strategy === "string" &&
    Array.isArray(plan.tips) &&
    Array.isArray(plan.watchouts) &&
    Array.isArray(plan.sessions)
  );
}

export function validateSprintPlanShape(value: unknown): value is SprintPlan {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const plan = value as Record<string, unknown>;

  return (
    typeof plan.headline === "string" &&
    typeof plan.coachNote === "string" &&
    typeof plan.winCondition === "string" &&
    typeof plan.resetCue === "string" &&
    Array.isArray(plan.frictionGuard) &&
    Array.isArray(plan.stages)
  );
}
