"use client";

import { useDeferredValue, useState, useTransition } from "react";

import { plannerSample } from "@/lib/app-config";
import { exportPlannerPdf } from "@/lib/pdf-export";
import { countListItems } from "@/lib/utils";
import type { PlannerPlan } from "@/lib/types";

export function PlannerPage() {
  const [subject, setSubject] = useState("");
  const [topics, setTopics] = useState("");
  const [goalDate, setGoalDate] = useState("");
  const [sessionsPerWeek, setSessionsPerWeek] = useState("");
  const [minutesPerSession, setMinutesPerSession] = useState("");
  const [plan, setPlan] = useState<PlannerPlan | null>(null);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const deferredTopics = useDeferredValue(topics);
  const topicCount = countListItems(deferredTopics);

  const handleBuild = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    startTransition(async () => {
      try {
        const response = await fetch("/api/planner", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            goalDate,
            minutesPerSession: Number(minutesPerSession),
            sessionsPerWeek: Number(sessionsPerWeek),
            subject,
            topics,
          }),
        });

        const data = (await response.json()) as PlannerPlan & { error?: string };

        if (!response.ok || !data.sessions) {
          throw new Error(data.error || "Unable to build the revision plan.");
        }

        setPlan(data);
      } catch (requestError) {
        setPlan(null);
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Unable to build the revision plan.",
        );
      }
    });
  };

  return (
    <div className="workspace-grid">
      <form className="panel panel--form" onSubmit={handleBuild}>
        <div className="panel__header">
          <div>
            <p className="panel__eyebrow">Planning inputs</p>
            <h2>Build a revision sequence</h2>
          </div>
          <button
            className="button button--ghost"
            type="button"
            onClick={() => {
              setSubject(plannerSample.subject);
              setTopics(plannerSample.topics);
              setGoalDate(plannerSample.goalDate);
              setSessionsPerWeek(plannerSample.sessionsPerWeek);
              setMinutesPerSession(plannerSample.minutesPerSession);
              setError("");
            }}
          >
            Load sample
          </button>
        </div>

        <label className="field">
          <span>Subject or exam</span>
          <input
            onChange={(event) => setSubject(event.target.value)}
            placeholder="Example: Biology Midterm"
            value={subject}
          />
        </label>

        <label className="field">
          <span>Topics</span>
          <textarea
            onChange={(event) => setTopics(event.target.value)}
            placeholder="List one topic per line"
            rows={10}
            value={topics}
          />
        </label>

        <div className="field-grid">
          <label className="field">
            <span>Target date</span>
            <input onChange={(event) => setGoalDate(event.target.value)} type="date" value={goalDate} />
          </label>

          <label className="field">
            <span>Sessions per week</span>
            <input
              min="1"
              onChange={(event) => setSessionsPerWeek(event.target.value)}
              placeholder="4"
              type="number"
              value={sessionsPerWeek}
            />
          </label>

          <label className="field">
            <span>Minutes per session</span>
            <input
              min="20"
              onChange={(event) => setMinutesPerSession(event.target.value)}
              placeholder="50"
              type="number"
              value={minutesPerSession}
            />
          </label>
        </div>

        <div className="info-strip">
          <div>
            <span>Topic lines</span>
            <strong>{topicCount}</strong>
          </div>
          <div>
            <span>Weekly sessions</span>
            <strong>{sessionsPerWeek || "--"}</strong>
          </div>
          <div>
            <span>Minutes each</span>
            <strong>{minutesPerSession || "--"}</strong>
          </div>
        </div>

        <div className="panel__actions">
          <button className="button button--primary" disabled={isPending} type="submit">
            {isPending ? "Building plan..." : "Generate plan"}
          </button>
          <button
            className="button button--ghost"
            type="button"
            onClick={() => {
              setSubject("");
              setTopics("");
              setGoalDate("");
              setSessionsPerWeek("");
              setMinutesPerSession("");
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
            <p className="panel__eyebrow">Revision map</p>
            <h2>Study runway</h2>
          </div>
          {plan ? (
            <button
              className="button button--ghost"
              onClick={() => exportPlannerPdf(plan, subject)}
              type="button"
            >
              Download PDF
            </button>
          ) : null}
        </div>

        {plan ? (
          <div className="planner-output">
            <p className="planner-overview">{plan.overview}</p>

            <section className="insight-block">
              <span className="insight-block__label">Planning strategy</span>
              <p>{plan.strategy}</p>
            </section>

            <div className="timeline">
              {plan.sessions.map((session) => (
                <article className="timeline-card" key={session.label}>
                  <span>{session.label}</span>
                  <strong>{session.focus}</strong>
                  <p>{session.task}</p>
                  <em>{session.checkpoint}</em>
                </article>
              ))}
            </div>

            <div className="insight-grid">
              <section className="list-panel">
                <span className="insight-block__label">Keep doing this</span>
                <div className="tip-list">
                  {plan.tips.map((tip) => (
                    <p key={tip}>{tip}</p>
                  ))}
                </div>
              </section>

              <section className="list-panel">
                <span className="insight-block__label">Watch for this</span>
                <div className="tip-list tip-list--warning">
                  {plan.watchouts.map((tip) => (
                    <p key={tip}>{tip}</p>
                  ))}
                </div>
              </section>
            </div>
          </div>
        ) : (
          <div className="empty-state">
            <h3>Your plan appears here</h3>
            <p>
              This page helps you sequence topics into realistic sessions instead
              of trying to do everything from one giant prompt box.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
