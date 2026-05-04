import { AppShell } from "@/components/app-shell";
import { PlannerPage } from "@/components/planner-page";

export default function PlannerRoutePage() {
  return (
    <AppShell
      eyebrow="Revision planner"
      title="Turn a big subject into a study runway"
      description="Build a clean revision sequence from your topics, available time, and target date so you know what to study next."
    >
      <PlannerPage />
    </AppShell>
  );
}
