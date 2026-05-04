import { AppShell } from "@/components/app-shell";
import { SprintPage } from "@/components/sprint-page";

export default function SprintRoutePage() {
  return (
    <AppShell
      eyebrow="Sprint coach"
      title="Plan one focused session at a time"
      description="Create a short study sprint with a warm-up, focus block, recall check, and reset step based on your current energy."
    >
      <SprintPage />
    </AppShell>
  );
}
