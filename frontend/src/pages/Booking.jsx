import { useEffect, useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { api } from "../lib/api";
import { validateEmail } from "../lib/email";

export default function Booking() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [packages, setPackages] = useState([]);
  const [venues, setVenues] = useState([]);
  const [tiers, setTiers] = useState([]);
  const [form, setForm] = useState({
    organizer_name: "",
    organizer_email: "",
    phone: "",
    event_date: "",
    venue_id: "",
    package_id: params.get("package") || "",
    attendees_estimate: 150,
    target_raise: 50000,
    sponsor_tier_id: "",
    notes: "",
    opt_in_marketing: false,
  });
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/packages").then((r) => setPackages(r.data));
    api.get("/venues").then((r) => setVenues(r.data));
    api.get("/sponsor-tiers").then((r) => setTiers(r.data));
  }, []);

  const update = (k, v) => {
    setForm({ ...form, [k]: v });
    if (k === "organizer_email") {
      const r = validateEmail(v);
      setEmailError(v ? (r.valid ? "" : r.error) : "");
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.organizer_name || !form.organizer_email) {
      setError("Name and email are required.");
      return;
    }
    const r = validateEmail(form.organizer_email);
    if (!r.valid) {
      setEmailError(r.error);
      setError("Please fix the email field before submitting.");
      return;
    }
    if (!policyAccepted) {
      setError("Please accept the Terms, Privacy and Cookie policies to continue.");
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post("/bookings", form);
      setDone(data);
    } catch (e2) {
      setError(e2?.response?.data?.detail || "Submission failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="oce-container py-20" data-testid="booking-thanks">
        <span className="oce-eyebrow">Booking received</span>
        <h1 className="oce-h1 mt-3">Thanks — our concierge will follow up within 2 business days.</h1>
        <hr className="oce-gold-rule mt-4" />
        <p className="oce-lead mt-6">
          Reference ID: <strong data-testid="booking-id">{done.id}</strong>
        </p>
        <button onClick={() => navigate("/")} className="oce-btn oce-btn--primary mt-6" data-testid="booking-back-home">
          Back to home
        </button>
      </div>
    );
  }

  const today = new Date().toISOString().split("T")[0];

  return (
    <div data-testid="booking-page">
      <section className="oce-container py-16">
        <span className="oce-eyebrow">Request Package Quote</span>
        <h1 className="oce-h1 mt-3" data-testid="booking-title">
          Tell us about your weekend
        </h1>
        <p className="oce-lead mt-4">
          Three quick steps; we'll respond with a tailored package, staffing matrix and donor-tier
          plan within 48 hours.
        </p>
      </section>

      <form className="oce-container pb-20" onSubmit={submit} data-testid="booking-form">
        <div className="oce-card">
          <span className="oce-eyebrow">Step 1 · Event basics</span>
          <div className="grid md:grid-cols-2 gap-4 mt-4">
            <div>
              <label className="oce-label" htmlFor="org-name">Organizer name *</label>
              <input
                id="org-name"
                data-testid="booking-name"
                className="oce-input"
                value={form.organizer_name}
                onChange={(e) => update("organizer_name", e.target.value)}
                required
              />
            </div>
            <div>
              <label className="oce-label" htmlFor="org-email">Organizer email *</label>
              <input
                id="org-email"
                data-testid="booking-email"
                className="oce-input"
                type="email"
                value={form.organizer_email}
                onChange={(e) => update("organizer_email", e.target.value)}
                aria-invalid={emailError ? "true" : "false"}
                aria-describedby="org-email-help"
                required
              />
              {emailError && (
                <p
                  id="org-email-help"
                  data-testid="booking-email-error"
                  className="mt-1 text-xs"
                  style={{ color: "#DC2626" }}
                  role="alert"
                >
                  {emailError}
                </p>
              )}
            </div>
            <div>
              <label className="oce-label" htmlFor="phone">Phone</label>
              <input
                id="phone"
                data-testid="booking-phone"
                className="oce-input"
                value={form.phone}
                onChange={(e) => update("phone", e.target.value)}
              />
            </div>
            <div>
              <label className="oce-label" htmlFor="date">Event date</label>
              <input
                id="date"
                data-testid="booking-date"
                className="oce-input"
                type="date"
                min={today}
                value={form.event_date}
                onChange={(e) => update("event_date", e.target.value)}
              />
            </div>
            <div>
              <label className="oce-label" htmlFor="attendees">Attendees estimate</label>
              <input
                id="attendees"
                data-testid="booking-attendees"
                className="oce-input"
                type="number"
                min={1}
                value={form.attendees_estimate}
                onChange={(e) => update("attendees_estimate", parseInt(e.target.value) || 0)}
              />
            </div>
            <div>
              <label className="oce-label" htmlFor="target">Target raise ($)</label>
              <input
                id="target"
                data-testid="booking-target"
                className="oce-input"
                type="number"
                min={0}
                value={form.target_raise}
                onChange={(e) => update("target_raise", parseFloat(e.target.value) || 0)}
              />
            </div>
          </div>
        </div>

        <div className="oce-card mt-6">
          <span className="oce-eyebrow">Step 2 · Package & venue</span>
          <div className="grid md:grid-cols-2 gap-4 mt-4">
            <div>
              <label className="oce-label" htmlFor="pkg">Package</label>
              <select
                id="pkg"
                data-testid="booking-package"
                className="oce-input"
                value={form.package_id}
                onChange={(e) => update("package_id", e.target.value)}
              >
                <option value="">— Select package —</option>
                {packages.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="oce-label" htmlFor="venue">Venue (optional)</label>
              <select
                id="venue"
                data-testid="booking-venue"
                className="oce-input"
                value={form.venue_id}
                onChange={(e) => update("venue_id", e.target.value)}
              >
                <option value="">— Any / suggest one —</option>
                {venues.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} — {v.city}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="oce-card mt-6">
          <span className="oce-eyebrow">Step 3 · Sponsor & notes</span>
          <div className="grid md:grid-cols-2 gap-4 mt-4">
            <div>
              <label className="oce-label" htmlFor="tier">Sponsor tier preference</label>
              <select
                id="tier"
                data-testid="booking-tier"
                className="oce-input"
                value={form.sponsor_tier_id}
                onChange={(e) => update("sponsor_tier_id", e.target.value)}
              >
                <option value="">— None / TBD —</option>
                {tiers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="oce-label" htmlFor="notes">Additional notes</label>
              <textarea
                id="notes"
                data-testid="booking-notes"
                className="oce-input"
                style={{ height: 100, paddingTop: 12, paddingBottom: 12 }}
                value={form.notes}
                onChange={(e) => update("notes", e.target.value)}
              />
            </div>
            <label className="md:col-span-2 flex items-center gap-2 text-sm" style={{ color: "var(--text-secondary)" }}>
              <input
                type="checkbox"
                data-testid="booking-optin"
                checked={form.opt_in_marketing}
                onChange={(e) => update("opt_in_marketing", e.target.checked)}
              />
              I agree to receive concierge updates by email.
            </label>
          </div>
        </div>

        {error && (
          <p className="mt-4 text-sm" style={{ color: "#DC2626" }} data-testid="booking-error">
            {error}
          </p>
        )}

        <label
          className="mt-6 flex items-start gap-3 text-sm"
          style={{ color: "var(--text-secondary)" }}
          data-testid="booking-policy-label"
        >
          <input
            type="checkbox"
            data-testid="booking-policy-checkbox"
            checked={policyAccepted}
            onChange={(e) => setPolicyAccepted(e.target.checked)}
            required
            style={{ marginTop: 3 }}
          />
          <span>
            I have read and agree to the{" "}
            <Link to="/terms" style={{ textDecoration: "underline" }}>Terms</Link>,{" "}
            <Link to="/privacy" style={{ textDecoration: "underline" }}>Privacy Policy</Link> and{" "}
            <Link to="/cookies" style={{ textDecoration: "underline" }}>Cookie Policy</Link>.
          </span>
        </label>

        <div className="mt-6 flex gap-3 flex-wrap">
          <button
            type="submit"
            disabled={submitting || !policyAccepted || !!emailError}
            className="oce-btn oce-btn--primary"
            data-testid="booking-submit"
          >
            {submitting ? "Submitting…" : "Submit booking request"}
          </button>
          <p className="text-xs" style={{ color: "var(--text-muted)", alignSelf: "center" }}>
            By submitting you agree to our Terms & Privacy Policy.
          </p>
        </div>
      </form>
    </div>
  );
}
