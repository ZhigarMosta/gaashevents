import { useEffect, useState } from "react";
import { api, formatCurrency } from "../lib/api";
import { Link } from "react-router-dom";

export default function EventFormats() {
  const [packages, setPackages] = useState([]);
  const [itineraries, setItineraries] = useState([]);

  useEffect(() => {
    api.get("/packages").then((r) => setPackages(r.data));
    api.get("/itineraries").then((r) => setItineraries(r.data));
  }, []);

  return (
    <div data-testid="event-formats-page">
      <section className="oce-container py-16">
        <span className="oce-eyebrow">Event Formats</span>
        <h1 className="oce-h1 mt-3" data-testid="formats-page-title">
          Casino formats engineered for fundraising
        </h1>
        <p className="oce-lead mt-4">
          From intimate after-parties to black-tie galas, each format is shipped with a staffing
          matrix, vetted venue list and donor-tier coordination playbook.
        </p>
      </section>

      <section className="oce-container">
        <div className="grid md:grid-cols-2 gap-6" data-testid="formats-grid">
          {packages.map((p) => (
            <article key={p.id} className="oce-card" data-testid={`format-card-${p.id}`}>
              <span className="oce-eyebrow">{p.format}</span>
              <h2
                className="mt-2"
                style={{ fontFamily: "var(--font-heading)", fontSize: "1.4rem", fontWeight: 700 }}
              >
                {p.name}
              </h2>
              <hr className="oce-gold-rule mt-3" />
              <p className="text-sm mt-4" style={{ color: "var(--text-secondary)" }}>
                {p.summary || p.description}
              </p>

              <div className="grid grid-cols-3 gap-4 mt-5 text-sm">
                <div>
                  <div className="text-xs uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
                    Price
                  </div>
                  <div className="mt-1 font-semibold">
                    {formatCurrency(p.price_min, "en-US", p.currency || "USD")} –{" "}
                    {formatCurrency(p.price_max, "en-US", p.currency || "USD")}
                  </div>
                </div>
                <div>
                  <div className="text-xs uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
                    Capacity
                  </div>
                  <div className="mt-1 font-semibold">
                    {p.capacity_min}–{p.capacity_max}
                  </div>
                </div>
                <div>
                  <div className="text-xs uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
                    Staff
                  </div>
                  <div className="mt-1 font-semibold">
                    {(p.staffing_estimate?.dealers || 0) +
                      (p.staffing_estimate?.runners || 0) +
                      (p.staffing_estimate?.manager || 0)}{" "}
                    crew
                  </div>
                </div>
              </div>

              <div className="mt-5 flex gap-2 flex-wrap">
                {(p.tags || []).map((t) => (
                  <span key={t} className="oce-tag">
                    {t}
                  </span>
                ))}
              </div>

              <div className="mt-6 flex gap-3">
                <Link
                  to={`/contact?package=${p.id}`}
                  className="oce-btn oce-btn--primary"
                  data-testid={`format-cta-${p.id}`}
                >
                  I want this format
                </Link>
                <Link to="/matchboard" className="oce-btn oce-btn--outline">
                  Match venue
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="oce-container py-20">
        <span className="oce-eyebrow">Sample Itineraries</span>
        <h2 className="oce-h2 mt-2">How a fundraising evening unfolds</h2>
        <div className="grid md:grid-cols-2 gap-6 mt-6" data-testid="itineraries-grid">
          {itineraries.map((it) => (
            <div key={it.id} className="oce-card" data-testid={`itinerary-${it.id}`}>
              <h3 style={{ fontFamily: "var(--font-heading)", fontSize: "1.15rem", fontWeight: 700 }}>
                {it.name}
              </h3>
              <hr className="oce-gold-rule mt-3" />
              <ul className="mt-4 space-y-2 text-sm">
                {(it.timeline || []).map((t, i) => (
                  <li key={i} className="flex gap-4">
                    <span
                      style={{
                        color: "var(--brand-gold)",
                        fontFamily: "var(--font-heading)",
                        fontWeight: 700,
                        minWidth: 60,
                      }}
                    >
                      {t.time}
                    </span>
                    <span style={{ color: "var(--text-secondary)" }}>{t.activity}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
