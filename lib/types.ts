export type StudyTaskId = "summary" | "key_points" | "flashcards" | "quiz";

export type StudyTask = {
  id: StudyTaskId;
  label: string;
  shortLabel: string;
  description: string;
};
