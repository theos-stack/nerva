"use client";

import { useState, useTransition } from "react";

import { energyOptions, sprintSample } from "@/lib/app-config";
import { exportSprintPdf } from "@/lib/pdf-export";
import type { SprintEnergy, SprintPlan } from "@/lib/types";

export function SprintPage() {
  const [goal, setGoal] = useState("");
  const [duration, setDuration] = useState("");
  const [energy, setEnergy] = useState<SprintEnergy>("steady");
  const [distractions, setDistractions] = useState("");
  const [plan, setPlan] = useState<SprintPlan | null>(null);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleCreate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    startTransition(async () => {
      try {
        const response = await fetch("/api/sprint", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            distractions,
            duration: Number(duration),
            energy,
            goal,
          }),
        });

        const data = (await response.json()) as SprintPlan & { error?: string };

        if (!response.ok || !data.stages) {
          throw new Error(data.error || "Unable to build the sprint.");
        }

        setPlan(data);
      } catch (requestError) {
        setPlan(null);
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Unable to build the sprint.",
        );
      }
    });
  };

  return (
    <div className="workspace-grid">
      <form className="panel panel--form" onSubmit={handleCreate}>
        <div className="panel__header">
          <div>
            <p className="panel__eyebrow">Sprint builder</p>
            <h2>Set up one focused session</h2>
          </div>
          <button
            className="button button--ghost"
            type="button"
            onClick={() => {
              setGoal(sprintSample.goal);
              setDuration(sprintSample.duration);
              setEnergy(sprintSample.energy);
              setDistractions(sprintSample.distractions);
              setError("");
            }}
          >
            Load sample
          </button>
        </div>

        <label className="field">
          <span>Session goal</span>
          <textarea
            onChange={(event) => setGoal(event.target.value)}
            placeholder="What exactly should this study session achieve?"
            rows={5}
            value={goal}
          />
        </label>

        <div className="field-grid">
          <label className="field">
            <span>Duration</span>
            <input
              min="20"
              onChange={(event) => setDuration(event.target.value)}
              placeholder="45"
              type="number"
              value={duration}
            />
          </label>

          <label className="field">
            <span>Energy</span>
            <select onChange={(event) => setEnergy(event.target.value as SprintEnergy)} value={energy}>
              {energyOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="field">
          <span>Main distractions</span>
          <input
            onChange={(event) => setDistractions(event.target.value)}
            placeholder="What usually breaks your attention?"
            value={distractions}
          />
        </label>

        <div className="panel__actions">
          <button className="button button--primary" disabled={isPending} type="submit">
            {isPending ? "Building sprint..." : "Create sprint"}
          </button>
          <button
            className="button button--ghost"
            type="button"
            onClick={() => {
              setGoal("");
              setDuration("");
              setEnergy("steady");
              setDistractions("");
              setPlan(null);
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
            <p className="panel__eyebrow">Focus session</p>
            <h2>Sprint flow</h2>
          </div>
          {plan ? (
            <button
              className="button button--ghost"
              onClick={() => exportSprintPdf(plan, goal)}
              type="button"
            >
              Download PDF
            </button>
          ) : null}
        </div>

        {plan ? (
          <div className="sprint-output">
            <p className="planner-overview">{plan.headline}</p>

            <section className="insight-block">
              <span className="insight-block__label">Coach note</span>
              <p>{plan.coachNote}</p>
            </section>

            <div className="stage-stack">
              {plan.stages.map((stage) => (
                <article className="stage-card" key={stage.label}>
                  <span>{stage.minutes} min</span>
                  <strong>{stage.label}</strong>
                  <p>{stage.instruction}</p>
                </article>
              ))}
            </div>

            <div className="insight-grid">
              <section className="list-panel">
                <span className="insight-block__label">Friction guard</span>
                <div className="tip-list">
                  {plan.frictionGuard.map((tip) => (
                    <p key={tip}>{tip}</p>
                  ))}
                </div>
              </section>

              <section className="list-panel">
                <span className="insight-block__label">Win condition</span>
                <p className="sprint-reminder">{plan.winCondition}</p>
                <span className="insight-block__label insight-block__label--spaced">Reset cue</span>
                <p className="sprint-reminder">{plan.resetCue}</p>
              </section>
            </div>
          </div>
        ) : (
          <div className="empty-state">
            <h3>Your study sprint appears here</h3>
            <p>
              This page turns one goal into a practical session rhythm with a
              beginning, middle, recall check, and finish.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
