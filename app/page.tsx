import { AppShell } from "@/components/app-shell";
import { HomeHub } from "@/components/home-hub";
import { brand } from "@/lib/brand";

export default function HomePage() {
  return (
    <AppShell
      eyebrow="Study system"
      title={brand.name}
      description="A calm learning workspace with separate tools for understanding notes, building revision plans, and running focused study sessions."
    >
      <HomeHub />
    </AppShell>
  );
}
