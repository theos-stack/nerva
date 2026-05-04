import type { HomeTool, NavItem, NoteMode, SprintEnergy } from "@/lib/types";

export const navItems: NavItem[] = [
  { href: "/", label: "Home" },
  { href: "/lab", label: "Note Lab" },
  { href: "/planner", label: "Planner" },
  { href: "/sprint", label: "Sprint Coach" },
];

export const noteModes: NoteMode[] = [
  {
    id: "decode",
    label: "Decode",
    shortLabel: "DC",
    description: "Explain dense notes in simpler language.",
  },
  {
    id: "quiz_me",
    label: "Quiz Me",
    shortLabel: "QZ",
    description: "Create a compact self-test from the notes.",
  },
  {
    id: "flashcards_plus",
    label: "Flashcards+",
    shortLabel: "FC",
    description: "Turn the notes into recall-ready Q and A cards.",
  },
  {
    id: "memory_hooks",
    label: "Memory Hooks",
    shortLabel: "MH",
    description: "Generate cues, patterns, and mnemonics to remember faster.",
  },
];

export const homeTools: HomeTool[] = [
  {
    href: "/lab",
    label: "Note Lab",
    description: "Transform rough notes into explanations, flashcards, quizzes, and memory hooks.",
    stat: "Core study tool",
    tone: "blue",
  },
  {
    href: "/planner",
    label: "Revision Planner",
    description: "Map topics into realistic sessions based on your deadline and available study time.",
    stat: "New feature",
    tone: "mint",
  },
  {
    href: "/sprint",
    label: "Sprint Coach",
    description: "Build one focused study session with energy-aware pacing and distraction control.",
    stat: "Focus tool",
    tone: "lime",
  },
];

export const plannerSample = {
  goalDate: "2026-05-22",
  minutesPerSession: "50",
  sessionsPerWeek: "4",
  subject: "Biology Midterm",
  topics: `Cell structure\nPhotosynthesis\nRespiration\nEnzymes\nTransport in plants\nEcology basics`,
};

export const sprintSample = {
  distractions: "Phone notifications, jumping between tabs, starting without a clear finish line",
  duration: "45",
  energy: "steady" as SprintEnergy,
  goal: "Review photosynthesis, compare it with respiration, and end by testing myself from memory.",
};

export const energyOptions: Array<{ label: string; value: SprintEnergy }> = [
  { label: "Low energy", value: "low" },
  { label: "Steady focus", value: "steady" },
  { label: "High energy", value: "high" },
];
