import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, formatCurrency } from "../lib/api";
import { ArrowRight, Users, Calendar, ShieldCheck } from "lucide-react";

export default function Home() {
  const [cases, setCases] = useState([]);
  const [tiers, setTiers] = useState([]);

  useEffect(() => {
    api.get("/case-studies").then((r) => setCases(r.data.slice(0, 3))).catch(() => {});
    api.get("/sponsor-tiers").then((r) => setTiers(r.data.slice(0, 3))).catch(() => {});
  }, []);

  return (
    <div data-testid="home-page">
      {/* HERO */}
      <section
        style={{
          background:
            "linear-gradient(180deg, #fff 0%, #fff 60%, var(--color-bg) 100%)",
          paddingTop: 88,
          paddingBottom: 88,
        }}
      >
        <div className="oce-container grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <span className="oce-eyebrow" data-testid="hero-eyebrow">
              Wedding Weekend Concierge · North America
            </span>
            <h1 className="oce-h1 mt-4" data-testid="hero-title">
              Premium Fundraising Weekends — Casino Entertainment with Concierge Planning
            </h1>
            <p className="oce-lead mt-5" data-testid="hero-subtitle">
              Full-service entertainment, licensed gaming operations, and donor-tier coordination
              for successful charity events. Editorial hospitality from quote to encore.
            </p>
            <div className="flex flex-wrap gap-3 mt-8">
              <Link to="/contact" data-testid="hero-primary-cta" className="oce-btn oce-btn--primary">
                Request Package Quote <ArrowRight size={18} className="ml-2" />
              </Link>
              <Link to="/matchboard" data-testid="hero-secondary-cta" className="oce-btn oce-btn--outline">
                Match My Venue
              </Link>
            </div>

            <div className="flex flex-wrap gap-6 mt-10">
              {[
                { icon: <Users size={18} />, label: "200+ guests handled" },
                { icon: <Calendar size={18} />, label: "<48h time-to-quote" },
                { icon: <ShieldCheck size={18} />, label: "Vetted venues only" },
              ].map((s) => (
                <div
                  key={s.label}
                  className="flex items-center gap-2 text-sm"
                  style={{ color: "var(--text-secondary)" }}
                  data-testid={`hero-trust-${s.label}`}
                >
                  <span style={{ color: "var(--brand-gold)" }}>{s.icon}</span>
                  {s.label}
                </div>
              ))}
            </div>
          </div>

          {/* Premium Service Panel */}
          <aside
            className="lg:col-span-5"
            data-testid="hero-premium-panel"
            style={{
              background: "var(--brand-navy)",
              color: "#E6EEF5",
              borderRadius: "var(--radius-lg)",
              padding: 32,
              boxShadow: "var(--shadow-high)",
            }}
          >
            <div className="oce-eyebrow" style={{ color: "var(--brand-gold)" }}>
              Hospitality Matchboard
            </div>
            <h3
              style={{
                color: "#fff",
                fontFamily: "var(--font-heading)",
                fontSize: "1.5rem",
                marginTop: 8,
              }}
            >
              Pair the right venue with the right entertainment in minutes.
            </h3>
            <ul className="mt-5 space-y-3 text-sm" style={{ color: "#C8D3E0" }}>
              <li>· Capacity & permit checks</li>
              <li>· Staffing matrix preview</li>
              <li>· Sponsor-tier modeling</li>
            </ul>
            <Link
              to="/matchboard"
              data-testid="hero-matchboard-cta"
              className="oce-btn oce-btn--gold mt-6"
              style={{ width: "100%" }}
            >
              Open Matchboard
            </Link>
          </aside>
        </div>
      </section>

      {/* Sponsor tier preview */}
      <section className="py-20">
        <div className="oce-container">
          <div className="flex items-end justify-between flex-wrap gap-4 mb-10">
            <div>
              <span className="oce-eyebrow">Sponsor Tiers</span>
              <h2 className="oce-h2 mt-2">Donor circles, transparent revenue.</h2>
            </div>
            <Link to="/sponsor-tiers" className="oce-btn oce-btn--outline" data-testid="sponsor-tiers-cta">
              View all tiers
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-6" data-testid="featured-tiers">
            {tiers.map((t) => (
              <div key={t.id} className="oce-card" data-testid={`tier-card-${t.id}`}>
                <span className="oce-eyebrow">{t.name}</span>
                <hr className="oce-gold-rule mt-3" />
                <div className="mt-4" style={{ fontFamily: "var(--font-heading)", fontSize: "1.6rem", fontWeight: 700 }}>
                  {formatCurrency(t.price)}
                </div>
                <ul className="mt-4 space-y-2 text-sm" style={{ color: "var(--text-secondary)" }}>
                  {(t.benefits || []).slice(0, 3).map((b) => (
                    <li key={b}>· {b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured case studies */}
      <section className="py-20" style={{ background: "var(--color-surface)" }}>
        <div className="oce-container">
          <div className="flex items-end justify-between flex-wrap gap-4 mb-10">
            <div>
              <span className="oce-eyebrow">Case Studies</span>
              <h2 className="oce-h2 mt-2">Recent fundraising weekends.</h2>
            </div>
            <Link to="/case-studies" className="oce-btn oce-btn--outline" data-testid="case-studies-cta">
              Browse all
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-6" data-testid="featured-case-studies">
            {cases.map((c) => (
              <Link
                key={c.id}
                to={`/case-study/${c.id}`}
                data-testid={`case-card-${c.id}`}
                className="oce-card"
                style={{ display: "block", textDecoration: "none", color: "inherit" }}
              >
                {c.thumbnail_url && (
                  <img
                    src={c.thumbnail_url}
                    alt={c.title}
                    style={{
                      width: "100%",
                      aspectRatio: "4/3",
                      objectFit: "cover",
                      borderRadius: "var(--radius-md)",
                      marginBottom: 16,
                    }}
                  />
                )}
                <h3 style={{ fontFamily: "var(--font-heading)", fontSize: "1.2rem" }}>{c.title}</h3>
                <p className="mt-2 text-sm" style={{ color: "var(--text-secondary)" }}>
                  {c.excerpt}
                </p>
                <div className="mt-4 flex gap-4 text-sm">
                  <span style={{ color: "var(--brand-gold)", fontWeight: 600 }}>
                    {formatCurrency(c.metrics?.raised_amount)}
                  </span>
                  <span style={{ color: "var(--text-muted)" }}>{c.metrics?.guests} guests</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
