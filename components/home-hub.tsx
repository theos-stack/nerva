import Link from "next/link";

import { homeTools } from "@/lib/app-config";
import { brand } from "@/lib/brand";

export function HomeHub() {
  return (
    <div className="hub-grid">
      <section className="hub-panel hub-panel--feature">
        <div className="feature-badge">New identity</div>
        <h2>{brand.name} is a study toolkit, not a single generator.</h2>
        <p>
          The experience is built around calm screens, focused actions, and a more
          refined flow for understanding, planning, and revision.
        </p>

        <div className="hub-stats">
          <div className="hub-stat">
            <span>Interface</span>
            <strong>Minimal and quiet</strong>
          </div>
          <div className="hub-stat">
            <span>Flow</span>
            <strong>Page-first navigation</strong>
          </div>
          <div className="hub-stat">
            <span>Tools</span>
            <strong>Lab, planner, sprint</strong>
          </div>
        </div>
      </section>

      <section className="hub-panel hub-panel--grid">
        {homeTools.map((tool) => (
          <Link className={`tool-card tool-card--${tool.tone}`} href={tool.href} key={tool.href}>
            <span className="tool-card__stat">{tool.stat}</span>
            <strong>{tool.label}</strong>
            <p>{tool.description}</p>
            <span className="tool-card__cta">Open page</span>
          </Link>
        ))}
      </section>
    </div>
  );
}
