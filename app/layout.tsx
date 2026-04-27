import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "StudyBuddy AI",
  description:
    "StudyBuddy AI turns class notes into summaries, flashcards, key points, and quizzes in one polished study workspace.",
};

type RootLayoutProps = Readonly<{
  children: React.ReactNode;
}>;

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
