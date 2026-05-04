import type { NoteModeId, SprintEnergy } from "@/lib/types";

type ValidationSuccess<T> = {
  data: T;
  ok: true;
};

type ValidationFailure = {
  error: string;
  ok: false;
};

type ValidationResult<T> = ValidationSuccess<T> | ValidationFailure;

const noteModeIds: NoteModeId[] = ["decode", "quiz_me", "flashcards_plus", "memory_hooks"];
const sprintEnergyIds: SprintEnergy[] = ["low", "steady", "high"];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function validateLabPayload(
  payload: unknown,
): ValidationResult<{ mode: NoteModeId; notes: string; objective: string }> {
  if (!isRecord(payload)) {
    return { error: "Expected an object payload.", ok: false };
  }

  const mode = String(payload.mode ?? "");
  const notes = String(payload.notes ?? "").trim();
  const objective = String(payload.objective ?? "").trim();

  if (!noteModeIds.includes(mode as NoteModeId)) {
    return { error: "Choose a valid note lab mode.", ok: false };
  }

  if (!notes) {
    return { error: "Paste some notes first.", ok: false };
  }

  return { data: { mode: mode as NoteModeId, notes, objective }, ok: true };
}

export function validatePlannerPayload(
  payload: unknown,
): ValidationResult<{
  goalDate: string;
  minutesPerSession: number;
  sessionsPerWeek: number;
  subject: string;
  topics: string;
}> {
  if (!isRecord(payload)) {
    return { error: "Expected an object payload.", ok: false };
  }

  const subject = String(payload.subject ?? "").trim();
  const topics = String(payload.topics ?? "").trim();
  const goalDate = String(payload.goalDate ?? "").trim();
  const sessionsPerWeek = Number(payload.sessionsPerWeek ?? 0);
  const minutesPerSession = Number(payload.minutesPerSession ?? 0);

  if (!subject) {
    return { error: "Add a subject or exam name.", ok: false };
  }

  if (!topics) {
    return { error: "Add at least one topic.", ok: false };
  }

  if (!goalDate) {
    return { error: "Choose a target date.", ok: false };
  }

  if (sessionsPerWeek < 1 || sessionsPerWeek > 14) {
    return { error: "Sessions per week must be between 1 and 14.", ok: false };
  }

  if (minutesPerSession < 20 || minutesPerSession > 180) {
    return { error: "Minutes per session must be between 20 and 180.", ok: false };
  }

  return {
    data: { goalDate, minutesPerSession, sessionsPerWeek, subject, topics },
    ok: true,
  };
}

export function validateSprintPayload(
  payload: unknown,
): ValidationResult<{
  distractions: string;
  duration: number;
  energy: SprintEnergy;
  goal: string;
}> {
  if (!isRecord(payload)) {
    return { error: "Expected an object payload.", ok: false };
  }

  const goal = String(payload.goal ?? "").trim();
  const distractions = String(payload.distractions ?? "").trim();
  const duration = Number(payload.duration ?? 0);
  const energy = String(payload.energy ?? "") as SprintEnergy;

  if (!goal) {
    return { error: "Add a study goal for the sprint.", ok: false };
  }

  if (!sprintEnergyIds.includes(energy)) {
    return { error: "Choose a valid energy level.", ok: false };
  }

  if (duration < 20 || duration > 120) {
    return { error: "Sprint duration must be between 20 and 120 minutes.", ok: false };
  }

  return {
    data: { distractions, duration, energy, goal },
    ok: true,
  };
}
