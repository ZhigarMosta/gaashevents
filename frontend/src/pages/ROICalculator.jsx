import { useState } from "react";
import { api, formatCurrency } from "../lib/api";
import { Link } from "react-router-dom";

export default function ROICalculator() {
  const [inp, setInp] = useState({
    guest_count: 200,
    avg_ticket: 125,
    avg_donation_rate: 0.2,
    avg_donation_amount: 300,
    sponsorships_text: "15000, 7500",
    package_cost: 24000,
    staffing_cost: 9000,
    venue_fee: 0,
    catering_per_guest: 30,
    overhead_pct: 0.1,
  });
  const [out, setOut] = useState(null);
  const [loading, setLoading] = useState(false);

  const run = async () => {
    setLoading(true);
    try {
      const sponsorships = inp.sponsorships_text
        .split(",")
        .map((s) => parseFloat(s.trim()))
        .filter((n) => !isNaN(n));
      const payload = { ...inp, sponsorships };
      delete payload.sponsorships_text;
      const { data } = await api.post("/roi/calculate", payload);
      setOut(data);
    } finally {
      setLoading(false);
    }
  };

  const downloadCsv = () => {
    if (!out) return;
    const rows = [["Metric", "Value"], ...Object.entries(out).map(([k, v]) => [k, v])];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "roi-scenario.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const fields = [
    ["guest_count", "Guests", 1],
    ["avg_ticket", "Avg ticket ($)", 1],
    ["avg_donation_rate", "Donation rate (0–1)", 0.01],
    ["avg_donation_amount", "Avg donation ($)", 1],
    ["package_cost", "Package cost ($)", 100],
    ["staffing_cost", "Staffing cost ($)", 100],
    ["venue_fee", "Venue fee ($)", 100],
    ["catering_per_guest", "F&B / guest ($)", 1],
    ["overhead_pct", "Overhead pct (0–1)", 0.01],
  ];

  return (
    <div data-testid="roi-page">
      <section className="oce-container py-16">
        <span className="oce-eyebrow">ROI Calculator</span>
        <h1 className="oce-h1 mt-3" data-testid="roi-page-title">
          Pre-flight your fundraising scenario
        </h1>
        <p className="oce-lead mt-4">
          Numeric proof-of-value: enter assumptions and download a scenario summary you can share
          with the board before locking the booking.
        </p>
      </section>

      <section className="oce-container">
        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 oce-card" data-testid="roi-inputs">
            <h2 className="oce-h2">Scenario inputs</h2>
            <hr className="oce-gold-rule mt-3" />
            <div className="grid md:grid-cols-2 gap-4 mt-6">
              {fields.map(([k, l, step]) => (
                <div key={k}>
                  <label className="oce-label">{l}</label>
                  <input
                    data-testid={`roi-input-${k}`}
                    className="oce-input"
                    type="number"
                    step={step}
                    value={inp[k]}
                    onChange={(e) => setInp({ ...inp, [k]: parseFloat(e.target.value) || 0 })}
                  />
                </div>
              ))}
              <div className="md:col-span-2">
                <label className="oce-label">Sponsorships (comma-separated, $)</label>
                <input
                  data-testid="roi-input-sponsorships"
                  className="oce-input"
                  value={inp.sponsorships_text}
                  onChange={(e) => setInp({ ...inp, sponsorships_text: e.target.value })}
                />
              </div>
            </div>
            <div className="mt-6 flex gap-3 flex-wrap">
              <button
                onClick={run}
                disabled={loading}
                className="oce-btn oce-btn--primary"
                data-testid="roi-run-btn"
              >
                {loading ? "Calculating…" : "Run Scenario"}
              </button>
              <button
                disabled={!out}
                onClick={downloadCsv}
                className="oce-btn oce-btn--outline"
                data-testid="roi-download-btn"
              >
                Download Scenario Summary
              </button>
              <Link to="/contact" className="oce-btn oce-btn--gold" data-testid="roi-quote-cta">
                Get a Quote with this Scenario
              </Link>
            </div>
          </div>

          <div
            className="lg:col-span-5"
            style={{ background: "var(--brand-navy)", color: "#E6EEF5", padding: 32, borderRadius: "var(--radius-lg)" }}
            data-testid="roi-output"
          >
            <span className="oce-eyebrow" style={{ color: "var(--brand-gold)" }}>
              Scenario Output
            </span>
            <h3
              style={{ fontFamily: "var(--font-heading)", color: "#fff", fontSize: "1.5rem", marginTop: 8 }}
            >
              Live ROI snapshot
            </h3>
            <div className="mt-6 space-y-3" data-testid="roi-output-list">
              {out ? (
                [
                  ["Ticket revenue", formatCurrency(out.ticket_revenue)],
                  ["Donations", formatCurrency(out.donation_revenue)],
                  ["Sponsorship", formatCurrency(out.sponsorship_revenue)],
                  ["Gross revenue", formatCurrency(out.gross_revenue)],
                  ["Total costs", formatCurrency(out.total_costs)],
                  ["Net revenue", formatCurrency(out.net_revenue)],
                  ["ROI %", `${out.roi_pct}%`],
                  ["Break-even guests", out.break_even_guests],
                ].map(([l, v]) => (
                  <div
                    key={l}
                    className="flex justify-between"
                    style={{ borderBottom: "1px solid rgba(255,255,255,0.08)", paddingBottom: 8 }}
                    data-testid={`roi-stat-${l}`}
                  >
                    <span style={{ color: "#AAB6C4", fontSize: "0.9rem" }}>{l}</span>
                    <span style={{ fontFamily: "var(--font-heading)", fontWeight: 700, fontSize: "1rem" }}>
                      {v}
                    </span>
                  </div>
                ))
              ) : (
                <p style={{ color: "#AAB6C4", fontSize: "0.9rem" }}>
                  Hit “Run Scenario” to compute revenue, costs, ROI and break-even.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
