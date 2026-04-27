import type { StudyTask } from "@/lib/types";

export const studyTasks: StudyTask[] = [
  {
    id: "summary",
    label: "Summary",
    shortLabel: "SU",
    description: "Condense long notes into a clean revision overview.",
  },
  {
    id: "key_points",
    label: "Key Points",
    shortLabel: "KP",
    description: "Pull out the facts and concepts that matter most.",
  },
  {
    id: "flashcards",
    label: "Flashcards",
    shortLabel: "FC",
    description: "Turn notes into active-recall question and answer pairs.",
  },
  {
    id: "quiz",
    label: "Quiz",
    shortLabel: "QZ",
    description: "Generate quick self-test questions with answers.",
  },
];
