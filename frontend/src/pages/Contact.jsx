import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";

export default function Contact() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [done, setDone] = useState(false);
  const [err, setErr] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    try {
      await api.post("/leads", { email, name, source: "sponsor_pack" });
      setDone(true);
    } catch (e2) {
      setErr(e2?.response?.data?.detail || "Failed");
    }
  };

  return (
    <div data-testid="contact-page">
      <section className="oce-container py-16">
        <div className="grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7">
            <span className="oce-eyebrow">Contact Concierge</span>
            <h1 className="oce-h1 mt-3" data-testid="contact-title">
              Two paths to a booked weekend
            </h1>
            <p className="oce-lead mt-4">
              The fastest route is our full booking form. Or grab the Sponsor Pack PDF for an
              internal review with your board first.
            </p>

            <div className="mt-8 grid sm:grid-cols-2 gap-4">
              <Link to="/booking" className="oce-card" data-testid="contact-booking-card" style={{ display: "block", color: "inherit", textDecoration: "none" }}>
                <span className="oce-eyebrow">Highest intent</span>
                <h3 className="mt-2" style={{ fontFamily: "var(--font-heading)", fontWeight: 700, fontSize: "1.2rem" }}>
                  Request Package Quote
                </h3>
                <p className="text-sm mt-2" style={{ color: "var(--text-secondary)" }}>
                  Three-step form with package, venue and sponsor tier. We respond in 48h.
                </p>
              </Link>

              <form onSubmit={submit} className="oce-card" data-testid="sponsor-pack-form">
                <span className="oce-eyebrow">Lead magnet</span>
                <h3 className="mt-2" style={{ fontFamily: "var(--font-heading)", fontWeight: 700, fontSize: "1.2rem" }}>
                  Download Sponsor Pack
                </h3>
                {done ? (
                  <p className="text-sm mt-3" style={{ color: "var(--brand-teal)" }} data-testid="sponsor-pack-success">
                    Thanks — check your inbox for the Sponsor Pack PDF.
                  </p>
                ) : (
                  <>
                    <div className="mt-3">
                      <label className="oce-label" htmlFor="lead-name">Name</label>
                      <input
                        id="lead-name"
                        data-testid="lead-name"
                        className="oce-input"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                    </div>
                    <div className="mt-3">
                      <label className="oce-label" htmlFor="lead-email">Email *</label>
                      <input
                        id="lead-email"
                        data-testid="lead-email"
                        className="oce-input"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                    {err && <p className="text-sm mt-2" style={{ color: "#DC2626" }}>{err}</p>}
                    <button type="submit" className="oce-btn oce-btn--gold mt-4 w-full" data-testid="lead-submit">
                      Download Sponsor Pack
                    </button>
                  </>
                )}
              </form>
            </div>
          </div>

          <aside
            className="lg:col-span-5"
            style={{ background: "var(--brand-navy)", borderRadius: "var(--radius-lg)", padding: 32, color: "#E6EEF5" }}
          >
            <span className="oce-eyebrow" style={{ color: "var(--brand-gold)" }}>
              Concierge desk
            </span>
            <h3 style={{ fontFamily: "var(--font-heading)", color: "#fff", fontSize: "1.4rem", marginTop: 8 }}>
              Maya Ortiz — Senior Concierge
            </h3>
            <p className="mt-3 text-sm" style={{ color: "#AAB6C4" }}>
              Maya.ortiz@northshorefunds.example<br />
              +1-617-555-0198
            </p>
            <hr className="my-6" style={{ border: "none", height: 1, background: "rgba(255,255,255,0.1)" }} />
            <p className="text-xs" style={{ color: "#AAB6C4" }}>
              We never share your details. This is entertainment and fundraising support — no real-money
              gambling is facilitated on-site.
            </p>
          </aside>
        </div>
      </section>
    </div>
  );
}
