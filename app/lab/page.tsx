import { AppShell } from "@/components/app-shell";
import { NoteLabPage } from "@/components/note-lab-page";

export default function LabPage() {
  return (
    <AppShell
      eyebrow="Note lab"
      title="Break notes into understanding"
      description="Paste rough class notes and turn them into clearer explanations, memory hooks, flashcards, or self-testing prompts."
    >
      <NoteLabPage />
    </AppShell>
  );
}
