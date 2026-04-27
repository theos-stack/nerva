"use client";

import { useDeferredValue, useState, useTransition } from "react";

import { studyTasks } from "@/lib/study-config";
import { formatStudyOutput, getNoteMetrics } from "@/lib/study-format";
import type { StudyTaskId } from "@/lib/types";

const sampleNotes = `Photosynthesis is the process plants use to make food. It happens mainly in the leaves, inside structures called chloroplasts. Chlorophyll absorbs sunlight and uses that energy to turn carbon dioxide from the air and water from the soil into glucose. Oxygen is released as a by-product. This process is important because it provides energy for the plant and helps maintain oxygen in the atmosphere. Factors like light intensity, carbon dioxide concentration, and temperature affect the rate of photosynthesis.`;

export function StudyBuddyApp() {
  const [task, setTask] = useState<StudyTaskId>("summary");
  const [notes, setNotes] = useState("");
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [isPending, startTransition] = useTransition();

  const deferredNotes = useDeferredValue(notes);
  const metrics = getNoteMetrics(deferredNotes);
  const selectedTask = studyTasks.find((item) => item.id === task) ?? studyTasks[0];

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setCopied(false);

    startTransition(async () => {
      try {
        const response = await fetch("/api/study", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ task, notes }),
        });

        const data = (await response.json()) as { answer?: string; error?: string };

        if (!response.ok || !data.answer) {
          throw new Error(data.error || "Unable to generate a study result right now.");
        }

        setAnswer(data.answer);
      } catch (requestError) {
        setAnswer("");
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Unable to generate a study result right now.",
        );
      }
    });
  };

  const handleCopy = async () => {
    if (!answer.trim()) {
      return;
    }

    await navigator.clipboard.writeText(answer);
    setCopied(true);
  };

  return (
    <main className="shell">
      <section className="hero">
        <div className="hero__copy">
          <div className="eyebrow">
            <span className="eyebrow__dot" />
            Study smarter, not heavier
          </div>
          <h1>StudyBuddy AI</h1>
          <p className="hero__lede">
            Turn rough notes into focused revision material in seconds. Summaries,
            key points, flashcards, and quizzes all live in one clean study desk.
          </p>

          <div className="hero__stats">
            <div className="stat-card">
              <span className="stat-card__label">Best for</span>
              <strong>Fast revision</strong>
            </div>
            <div className="stat-card">
              <span className="stat-card__label">Output styles</span>
              <strong>4 study modes</strong>
            </div>
            <div className="stat-card">
              <span className="stat-card__label">Designed for</span>
              <strong>Mobile to desktop</strong>
            </div>
          </div>
        </div>

        <aside className="hero__panel">
          <p className="hero__panel-kicker">Why it works</p>
          <ul className="hero__panel-list">
            <li>Transforms long notes into revision-ready study outputs.</li>
            <li>Supports active recall with flashcards and quiz generation.</li>
            <li>Feels lightweight enough for quick study sessions.</li>
          </ul>
        </aside>
      </section>

      <section className="workspace">
        <form className="composer" onSubmit={handleSubmit}>
          <div className="panel-heading">
            <div>
              <p className="panel-heading__kicker">Study setup</p>
              <h2>Pick a mode and paste your notes</h2>
            </div>
            <button
              className="ghost-button"
              type="button"
              onClick={() => {
                setNotes(sampleNotes);
                setTask("flashcards");
                setError("");
              }}
            >
              Load sample
            </button>
          </div>

          <div className="task-grid" role="radiogroup" aria-label="Study task">
            {studyTasks.map((item) => {
              const isActive = item.id === task;

              return (
                <button
                  key={item.id}
                  className={`task-tile${isActive ? " task-tile--active" : ""}`}
                  type="button"
                  onClick={() => setTask(item.id)}
                  aria-pressed={isActive}
                >
                  <span className="task-tile__icon">{item.shortLabel}</span>
                  <strong>{item.label}</strong>
                  <span>{item.description}</span>
                </button>
              );
            })}
          </div>

          <label className="input-group">
            <span className="input-group__header">
              <strong>Your notes</strong>
              <span>{metrics.words} words</span>
            </span>
            <textarea
              name="notes"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Paste lecture notes, textbook highlights, or rough revision points here..."
              rows={14}
            />
          </label>

          <div className="metrics-row">
            <div className="metric-pill">
              <span>Reading time</span>
              <strong>{metrics.readTimeLabel}</strong>
            </div>
            <div className="metric-pill">
              <span>Study density</span>
              <strong>{metrics.densityLabel}</strong>
            </div>
            <div className="metric-pill">
              <span>Selected mode</span>
              <strong>{selectedTask.label}</strong>
            </div>
          </div>

          <div className="composer__actions">
            <button className="primary-button" type="submit" disabled={isPending}>
              {isPending ? "Building your study set..." : `Generate ${selectedTask.label}`}
            </button>
            <button
              className="ghost-button"
              type="button"
              onClick={() => {
                setNotes("");
                setAnswer("");
                setError("");
                setCopied(false);
              }}
            >
              Reset
            </button>
          </div>

          {error ? <p className="error-banner">{error}</p> : null}
        </form>

        <section className="result-panel" aria-live="polite">
          <div className="panel-heading">
            <div>
              <p className="panel-heading__kicker">Study output</p>
              <h2>{selectedTask.label}</h2>
            </div>
            <button className="ghost-button" type="button" onClick={handleCopy}>
              {copied ? "Copied" : "Copy result"}
            </button>
          </div>

          {answer ? (
            <div className="result-box">{formatStudyOutput(answer)}</div>
          ) : (
            <div className="result-placeholder">
              <p>No study output yet.</p>
              <span>
                Choose a mode, paste your notes, and StudyBuddy AI will shape them
                into something easier to revise.
              </span>
            </div>
          )}
        </section>
      </section>
    </main>
  );
}
