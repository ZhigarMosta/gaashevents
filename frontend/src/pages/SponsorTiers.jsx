import { useEffect, useState } from "react";
import { api, formatCurrency } from "../lib/api";
import { Link } from "react-router-dom";

export default function SponsorTiers() {
  const [tiers, setTiers] = useState([]);
  const [selected, setSelected] = useState({});
  const [inputs, setInputs] = useState({
    guest_count: 200,
    avg_ticket: 125,
    avg_donation_rate: 0.2,
    avg_donation_amount: 300,
    package_cost: 24000,
    staffing_cost: 9000,
    venue_fee: 0,
    catering_per_guest: 30,
  });
  const [result, setResult] = useState(null);

  useEffect(() => {
    api.get("/sponsor-tiers").then((r) => setTiers(r.data));
  }, []);

  const toggle = (id) => setSelected((s) => ({ ...s, [id]: !s[id] }));
  const selectedIds = Object.keys(selected).filter((k) => selected[k]);

  const run = async () => {
    const { data } = await api.post("/sponsor-simulator", {
      ...inputs,
      selected_tier_ids: selectedIds,
    });
    setResult(data);
  };

  return (
    <div data-testid="sponsor-tiers-page">
      <section className="oce-container py-16">
        <span className="oce-eyebrow">Donor Circles</span>
        <h1 className="oce-h1 mt-3" data-testid="sponsor-page-title">
          Sponsor Tiers
        </h1>
        <p className="oce-lead mt-4">
          Curated donor circles with distinct benefit ladders and transparent revenue-share
          mechanics. Toggle tiers to see live impact on net to charity.
        </p>
      </section>

      <section className="oce-container">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="tiers-grid">
          {tiers.map((t) => {
            const isOn = !!selected[t.id];
            return (
              <button
                key={t.id}
                data-testid={`tier-toggle-${t.id}`}
                onClick={() => toggle(t.id)}
                className="oce-card text-left"
                style={{
                  borderColor: isOn ? "var(--brand-navy)" : "var(--border-soft)",
                  borderWidth: isOn ? 2 : 1,
                  background: isOn ? "rgba(10,37,64,0.03)" : "var(--color-surface)",
                  cursor: "pointer",
                  display: "block",
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="oce-eyebrow">{t.name}</span>
                  {isOn && (
                    <span
                      style={{
                        background: "var(--brand-gold)",
                        color: "var(--brand-navy)",
                        padding: "2px 10px",
                        borderRadius: 9999,
                        fontSize: "0.7rem",
                        fontWeight: 700,
                      }}
                    >
                      LOCKED
                    </span>
                  )}
                </div>
                <hr className="oce-gold-rule mt-3" />
                <div className="mt-4" style={{ fontFamily: "var(--font-heading)", fontSize: "1.7rem", fontWeight: 700 }}>
                  {formatCurrency(t.price)}
                </div>
                <ul className="mt-4 space-y-2 text-sm" style={{ color: "var(--text-secondary)" }}>
                  {(t.benefits || []).map((b) => (
                    <li key={b}>· {b}</li>
                  ))}
                </ul>
                <div className="mt-4 text-xs" style={{ color: "var(--text-muted)" }}>
                  Revenue share: {((t.revenue_share_pct || 0) * 100).toFixed(0)}%
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="oce-container py-20">
        <div className="oce-card" data-testid="revenue-share-simulator">
          <span className="oce-eyebrow">Revenue-Share Simulator</span>
          <h2 className="oce-h2 mt-2">Model donor uplift and net-to-charity</h2>
          <p className="text-sm mt-2" style={{ color: "var(--text-secondary)" }}>
            Toggle tiers above, set assumptions below, and run the simulator.
          </p>

          <div className="grid md:grid-cols-4 gap-4 mt-6">
            {[
              ["guest_count", "Guests"],
              ["avg_ticket", "Avg ticket ($)"],
              ["avg_donation_rate", "Donation rate (0–1)"],
              ["avg_donation_amount", "Avg donation ($)"],
              ["package_cost", "Package cost ($)"],
              ["staffing_cost", "Staffing cost ($)"],
              ["venue_fee", "Venue fee ($)"],
              ["catering_per_guest", "F&B / guest ($)"],
            ].map(([k, l]) => (
              <div key={k}>
                <label className="oce-label">{l}</label>
                <input
                  data-testid={`sim-input-${k}`}
                  className="oce-input"
                  type="number"
                  step="any"
                  value={inputs[k]}
                  onChange={(e) =>
                    setInputs({ ...inputs, [k]: parseFloat(e.target.value) || 0 })
                  }
                />
              </div>
            ))}
          </div>

          <div className="mt-6 flex gap-3 flex-wrap">
            <button onClick={run} className="oce-btn oce-btn--primary" data-testid="sim-run-btn">
              Run Simulation
            </button>
            <Link to="/contact" className="oce-btn oce-btn--outline" data-testid="sim-lock-tier">
              Lock This Tier
            </Link>
          </div>

          {result && (
            <div className="mt-8 grid md:grid-cols-4 gap-4" data-testid="sim-result">
              {[
                ["Sponsorship", result.sponsorship_revenue],
                ["Gross revenue", result.gross_revenue],
                ["Total costs", result.total_costs],
                ["Net to charity", result.net_to_charity],
              ].map(([l, v]) => (
                <div
                  key={l}
                  className="oce-card"
                  style={{ background: "var(--color-surface-muted)" }}
                  data-testid={`sim-stat-${l}`}
                >
                  <div className="text-xs uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
                    {l}
                  </div>
                  <div
                    className="mt-2"
                    style={{ fontFamily: "var(--font-heading)", fontSize: "1.4rem", fontWeight: 700 }}
                  >
                    {formatCurrency(v)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
