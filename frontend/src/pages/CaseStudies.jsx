import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, formatCurrency, formatDate } from "../lib/api";

export function CaseStudies() {
  const [cases, setCases] = useState([]);
  useEffect(() => {
    api.get("/case-studies").then((r) => setCases(r.data));
  }, []);

  return (
    <div data-testid="case-studies-page">
      <section className="oce-container py-16">
        <span className="oce-eyebrow">Case Studies</span>
        <h1 className="oce-h1 mt-3" data-testid="cases-page-title">
          Recent fundraising weekends
        </h1>
        <p className="oce-lead mt-4">
          Quantified outcomes from concierge-led casino nights, weekend galas and pop-up
          activations across North America.
        </p>
      </section>

      <section className="oce-container">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="cases-grid">
          {cases.map((c) => (
            <Link
              to={`/case-study/${c.id}`}
              key={c.id}
              className="oce-card"
              data-testid={`case-card-${c.id}`}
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
              <span className="oce-eyebrow">{formatDate(c.date)}</span>
              <h3
                className="mt-2"
                style={{ fontFamily: "var(--font-heading)", fontSize: "1.2rem", fontWeight: 700 }}
              >
                {c.title}
              </h3>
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
      </section>
    </div>
  );
}

export function CaseStudyDetail() {
  const { id } = useParams();
  const [c, setC] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    api
      .get(`/case-studies/${id}`)
      .then((r) => setC(r.data))
      .catch(() => setError(true));
  }, [id]);

  if (error) return <div className="oce-container py-20">Not found.</div>;
  if (!c) return <div className="oce-container py-20">Loading…</div>;

  return (
    <article data-testid="case-detail-page" className="oce-container py-16">
      <span className="oce-eyebrow">{formatDate(c.date)}</span>
      <h1 className="oce-h1 mt-3" data-testid="case-detail-title">
        {c.title}
      </h1>
      <hr className="oce-gold-rule mt-4" />
      {c.thumbnail_url && (
        <img
          src={c.thumbnail_url}
          alt={c.title}
          style={{
            width: "100%",
            aspectRatio: "16/9",
            objectFit: "cover",
            borderRadius: "var(--radius-lg)",
            marginTop: 32,
          }}
        />
      )}
      <div className="grid md:grid-cols-3 gap-4 mt-8" data-testid="case-metrics">
        {[
          ["Raised", formatCurrency(c.metrics?.raised_amount)],
          ["Guests", c.metrics?.guests],
          ["Sponsors", c.metrics?.sponsors],
        ].map(([l, v]) => (
          <div key={l} className="oce-card" style={{ background: "var(--color-surface-muted)" }}>
            <div className="text-xs uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
              {l}
            </div>
            <div
              className="mt-2"
              style={{ fontFamily: "var(--font-heading)", fontSize: "1.5rem", fontWeight: 700 }}
            >
              {v}
            </div>
          </div>
        ))}
      </div>
      <div
        className="prose mt-10"
        style={{ color: "var(--text-secondary)", lineHeight: 1.7, whiteSpace: "pre-wrap" }}
      >
        {c.content_md}
      </div>
      <div className="mt-10">
        <Link to="/contact" className="oce-btn oce-btn--primary" data-testid="case-cta">
          Request a similar weekend
        </Link>
      </div>
    </article>
  );
}
