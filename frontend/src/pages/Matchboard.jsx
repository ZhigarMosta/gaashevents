import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { Link } from "react-router-dom";

export default function Matchboard() {
  const [venues, setVenues] = useState([]);
  const [packages, setPackages] = useState([]);
  const [weights, setWeights] = useState({ guest_experience: 0.5, logistics_ease: 0.3, budget: 0.2 });
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    Promise.all([api.get("/venues"), api.get("/packages")]).then(([v, p]) => {
      setVenues(v.data);
      setPackages(p.data);
    });
  }, []);

  const recompute = async () => {
    setLoading(true);
    try {
      const { data } = await api.post("/matchboard/top", { weights, limit: 6 });
      setMatches(data.matches);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (venues.length && packages.length) recompute();
    // eslint-disable-next-line
  }, [venues.length, packages.length]);

  return (
    <div data-testid="matchboard-page">
      <section className="oce-container py-16">
        <span className="oce-eyebrow">Unique Feature</span>
        <h1 className="oce-h1 mt-3" data-testid="matchboard-title">
          Hospitality Matchboard
        </h1>
        <p className="oce-lead mt-4">
          Pair the right venue with the right entertainment package. Adjust the weight sliders to
          reflect your priorities — matches recompute in real-time.
        </p>
      </section>

      <section className="oce-container">
        <div className="grid lg:grid-cols-12 gap-8">
          {/* Filters / weights */}
          <aside className="lg:col-span-3 oce-card" data-testid="matchboard-weights">
            <span className="oce-eyebrow">Priorities</span>
            <h3 className="oce-h2 mt-2" style={{ fontSize: "1.2rem" }}>
              Weight sliders
            </h3>
            <hr className="oce-gold-rule mt-3" />
            <div className="mt-5 space-y-5" data-testid="weight-controls">
              {[
                ["guest_experience", "Guest Experience"],
                ["logistics_ease", "Logistics Ease"],
                ["budget", "Budget"],
              ].map(([k, l]) => (
                <div key={k}>
                  <div className="flex justify-between text-xs mb-1">
                    <span style={{ color: "var(--text-secondary)" }}>{l}</span>
                    <span style={{ color: "var(--brand-navy)", fontWeight: 700 }}>
                      {weights[k].toFixed(2)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={weights[k]}
                    onChange={(e) =>
                      setWeights({ ...weights, [k]: parseFloat(e.target.value) })
                    }
                    data-testid={`weight-${k}`}
                    aria-label={l}
                    style={{ width: "100%", accentColor: "var(--brand-navy)" }}
                  />
                </div>
              ))}
              <button onClick={recompute} className="oce-btn oce-btn--primary w-full" data-testid="recompute-btn">
                {loading ? "Computing…" : "Recompute matches"}
              </button>
            </div>
          </aside>

          {/* Matches list */}
          <div className="lg:col-span-6" data-testid="matchboard-results">
            <span className="oce-eyebrow">Top Matches</span>
            <h3 className="oce-h2 mt-2" style={{ fontSize: "1.3rem" }}>
              Recommended venue + package bundles
            </h3>
            <hr className="oce-gold-rule mt-3" />
            <div
              aria-live="polite"
              className="mt-6 space-y-4"
              data-testid="matches-live-region"
            >
              {matches.length === 0 && !loading && (
                <p style={{ color: "var(--text-muted)" }}>No matches yet. Adjust weights and recompute.</p>
              )}
              {matches.map((m, i) => (
                <div
                  key={`${m.venue_id}-${m.package_id}`}
                  className="oce-card"
                  data-testid={`match-${m.venue_id}-${m.package_id}`}
                >
                  <div className="flex items-center justify-between flex-wrap gap-3">
                    <div>
                      <div className="oce-eyebrow">Match #{i + 1}</div>
                      <h4
                        className="mt-1"
                        style={{ fontFamily: "var(--font-heading)", fontSize: "1.1rem", fontWeight: 700 }}
                      >
                        {m.venue_name} × {m.package_name}
                      </h4>
                    </div>
                    <div
                      style={{
                        padding: "8px 14px",
                        background: "var(--brand-navy)",
                        color: "#fff",
                        borderRadius: 9999,
                        fontFamily: "var(--font-heading)",
                        fontWeight: 700,
                      }}
                    >
                      {(m.score * 100).toFixed(0)}%
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-5 gap-2 text-xs">
                    {Object.entries(m.breakdown).map(([k, v]) => (
                      <div key={k} className="oce-tag" style={{ justifyContent: "center" }}>
                        {k.replace("_", " ")}: {(v * 100).toFixed(0)}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Summary */}
          <aside className="lg:col-span-3 oce-card" data-testid="matchboard-summary">
            <span className="oce-eyebrow">Concierge Note</span>
            <h3 className="oce-h2 mt-2" style={{ fontSize: "1.1rem" }}>
              Save your bundle
            </h3>
            <hr className="oce-gold-rule mt-3" />
            <p className="text-sm mt-4" style={{ color: "var(--text-secondary)" }}>
              Top match is the best fit given your priority weights. Lock it in by requesting a
              concierge quote — we'll attach the staffing matrix.
            </p>
            <Link to="/contact" className="oce-btn oce-btn--primary w-full mt-5" data-testid="save-match-cta">
              Save Match → Request Quote
            </Link>

            <div className="mt-6 text-xs" style={{ color: "var(--text-muted)" }}>
              <div className="mb-2">Loaded data:</div>
              <ul className="space-y-1">
                <li>· Venues: {venues.length}</li>
                <li>· Packages: {packages.length}</li>
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
