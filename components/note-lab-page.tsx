"use client";

import { useDeferredValue, useState, useTransition } from "react";

import { noteModes } from "@/lib/app-config";
import { countWords, estimateReadTime } from "@/lib/utils";
import type { NoteModeId } from "@/lib/types";

import { RenderRichText } from "./render-rich-text";

const sampleNotes = `Supply and demand influence market price. When demand increases while supply stays the same, prices usually rise. When supply increases while demand stays the same, prices often fall. Equilibrium price is the point where quantity demanded equals quantity supplied. Government policies, production costs, and consumer preferences can shift the curves and change the market outcome.`;

export function NoteLabPage() {
  const [mode, setMode] = useState<NoteModeId>("decode");
  const [notes, setNotes] = useState("");
  const [objective, setObjective] = useState("");
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const deferredNotes = useDeferredValue(notes);
  const wordCount = countWords(deferredNotes);
  const readTime = estimateReadTime(wordCount);

  const activeMode = noteModes.find((item) => item.id === mode) ?? noteModes[0];

  const handleGenerate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    startTransition(async () => {
      try {
        const response = await fetch("/api/lab", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mode, notes, objective }),
        });

        const data = (await response.json()) as { answer?: string; error?: string };

        if (!response.ok || !data.answer) {
          throw new Error(data.error || "Unable to build the note lab output.");
        }

        setAnswer(data.answer);
      } catch (requestError) {
        setAnswer("");
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Unable to build the note lab output.",
        );
      }
    });
  };

  return (
    <div className="workspace-grid">
      <form className="panel panel--form" onSubmit={handleGenerate}>
        <div className="panel__header">
          <div>
            <p className="panel__eyebrow">Mode selection</p>
            <h2>Choose what the notes should become</h2>
          </div>
          <button
            className="button button--ghost"
            type="button"
            onClick={() => {
              setNotes(sampleNotes);
              setObjective("Help me revise for a short economics test.");
              setMode("quiz_me");
              setError("");
            }}
          >
            Load sample
          </button>
        </div>

        <div className="mode-grid" role="radiogroup" aria-label="Note lab mode">
          {noteModes.map((item) => {
            const active = item.id === mode;

            return (
              <button
                aria-pressed={active}
                className={`mode-tile${active ? " mode-tile--active" : ""}`}
                key={item.id}
                onClick={() => setMode(item.id)}
                type="button"
              >
                <span>{item.shortLabel}</span>
                <strong>{item.label}</strong>
                <p>{item.description}</p>
              </button>
            );
          })}
        </div>

        <label className="field">
          <span>Notes</span>
          <textarea
            name="notes"
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Paste your lesson notes, textbook excerpts, or lecture points..."
            rows={12}
            value={notes}
          />
        </label>

        <label className="field">
          <span>Optional study target</span>
          <input
            name="objective"
            onChange={(event) => setObjective(event.target.value)}
            placeholder="Example: I need to remember causes, effects, and definitions."
            value={objective}
          />
        </label>

        <div className="info-strip">
          <div>
            <span>Words</span>
            <strong>{wordCount}</strong>
          </div>
          <div>
            <span>Read time</span>
            <strong>{readTime}</strong>
          </div>
          <div>
            <span>Active mode</span>
            <strong>{activeMode.label}</strong>
          </div>
        </div>

        <div className="panel__actions">
          <button className="button button--primary" disabled={isPending} type="submit">
            {isPending ? "Building output..." : `Generate ${activeMode.label}`}
          </button>
          <button
            className="button button--ghost"
            type="button"
            onClick={() => {
              setNotes("");
              setObjective("");
              setAnswer("");
              setError("");
            }}
          >
            Clear
          </button>
        </div>

        {error ? <p className="error-banner">{error}</p> : null}
      </form>

      <section className="panel panel--result">
        <div className="panel__header">
          <div>
            <p className="panel__eyebrow">Generated output</p>
            <h2>{activeMode.label}</h2>
          </div>
        </div>

        {answer ? (
          <div className="result-frame">
            <RenderRichText value={answer} />
          </div>
        ) : (
          <div className="empty-state">
            <h3>The output will appear here</h3>
            <p>
              This page is for transforming notes into clearer learning material,
              not for showing one giant landing screen.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
