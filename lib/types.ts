import type { Route } from "next";

export type StudyTaskId = "summary" | "key_points" | "flashcards" | "quiz";

export type StudyTask = {
  id: StudyTaskId;
  label: string;
  shortLabel: string;
  description: string;
};

export type NoteModeId = "decode" | "quiz_me" | "flashcards_plus" | "memory_hooks";

export type NoteMode = {
  id: NoteModeId;
  label: string;
  shortLabel: string;
  description: string;
};

export type PlannerSession = {
  checkpoint: string;
  focus: string;
  label: string;
  task: string;
};

export type PlannerPlan = {
  overview: string;
  sessions: PlannerSession[];
  strategy: string;
  tips: string[];
  watchouts: string[];
};

export type SprintEnergy = "low" | "steady" | "high";

export type SprintStage = {
  instruction: string;
  label: string;
  minutes: number;
};

export type SprintPlan = {
  coachNote: string;
  frictionGuard: string[];
  headline: string;
  resetCue: string;
  stages: SprintStage[];
  winCondition: string;
};

export type HomeTool = {
  description: string;
  href: Route;
  label: string;
  stat: string;
  tone: string;
};

export type NavItem = {
  href: Route;
  label: string;
};
