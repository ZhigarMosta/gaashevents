import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { readConsent, writeConsent } from "../lib/cookies";

export default function CookieBanner() {
  const [open, setOpen] = useState(false);
  const [customize, setCustomize] = useState(false);
  const [prefs, setPrefs] = useState({ analytics: false, marketing: false });

  useEffect(() => {
    const existing = readConsent();
    if (!existing) setOpen(true);
    const handler = () => {
      const c = readConsent();
      if (!c) setOpen(true);
    };
    window.addEventListener("oce-open-cookie-settings", () => {
      const c = readConsent() || { analytics: false, marketing: false };
      setPrefs({ analytics: !!c.analytics, marketing: !!c.marketing });
      setCustomize(true);
      setOpen(true);
    });
    window.addEventListener("oce-consent-cleared", handler);
    return () => window.removeEventListener("oce-consent-cleared", handler);
  }, []);

  if (!open) return null;

  const acceptAll = () => {
    writeConsent({ analytics: true, marketing: true });
    setOpen(false);
    setCustomize(false);
  };
  const rejectAll = () => {
    writeConsent({ analytics: false, marketing: false });
    setOpen(false);
    setCustomize(false);
  };
  const savePrefs = () => {
    writeConsent({ analytics: prefs.analytics, marketing: prefs.marketing });
    setOpen(false);
    setCustomize(false);
  };

  return (
    <div
      role="dialog"
      aria-labelledby="cookie-banner-title"
      aria-modal="false"
      data-testid="cookie-banner"
      style={{
        position: "fixed",
        zIndex: 60,
        left: 16,
        right: 16,
        bottom: 16,
        background: "var(--brand-navy)",
        color: "#E6EEF5",
        borderRadius: "var(--radius-lg)",
        padding: 24,
        boxShadow: "var(--shadow-high)",
        maxWidth: 920,
        margin: "0 auto",
      }}
    >
      {!customize ? (
        <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
          <div style={{ flex: 1 }}>
            <h3
              id="cookie-banner-title"
              style={{
                fontFamily: "var(--font-heading)",
                color: "#fff",
                fontSize: "1.15rem",
                fontWeight: 700,
              }}
            >
              We use cookies
            </h3>
            <p className="mt-2 text-sm" style={{ color: "#C8D3E0", maxWidth: 560 }}>
              Necessary cookies keep the site running. With your consent we also enable analytics
              and marketing cookies to improve concierge follow-up. See our{" "}
              <Link
                to="/cookies"
                style={{ color: "var(--brand-gold)", textDecoration: "underline" }}
                data-testid="cookie-banner-cookie-link"
              >
                Cookie Policy
              </Link>
              .
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              onClick={rejectAll}
              data-testid="cookie-reject-btn"
              className="oce-btn oce-btn--outline"
              style={{ borderColor: "#E6EEF5", color: "#E6EEF5" }}
            >
              Reject
            </button>
            <button
              onClick={() => setCustomize(true)}
              data-testid="cookie-customize-btn"
              className="oce-btn oce-btn--outline"
              style={{ borderColor: "#E6EEF5", color: "#E6EEF5" }}
            >
              Customize
            </button>
            <button onClick={acceptAll} data-testid="cookie-accept-btn" className="oce-btn oce-btn--gold">
              Accept all
            </button>
          </div>
        </div>
      ) : (
        <div data-testid="cookie-customize-panel">
          <h3
            id="cookie-banner-title"
            style={{ fontFamily: "var(--font-heading)", color: "#fff", fontSize: "1.15rem", fontWeight: 700 }}
          >
            Cookie preferences
          </h3>
          <div className="mt-4 space-y-3 text-sm">
            <label className="flex items-start gap-3" data-testid="cookie-pref-necessary">
              <input type="checkbox" checked readOnly />
              <span>
                <strong style={{ color: "#fff" }}>Necessary</strong>
                <span style={{ color: "#AAB6C4", display: "block" }}>
                  Required for the site to function. Cannot be disabled.
                </span>
              </span>
            </label>
            <label className="flex items-start gap-3" data-testid="cookie-pref-analytics">
              <input
                type="checkbox"
                checked={prefs.analytics}
                onChange={(e) => setPrefs({ ...prefs, analytics: e.target.checked })}
              />
              <span>
                <strong style={{ color: "#fff" }}>Analytics</strong>
                <span style={{ color: "#AAB6C4", display: "block" }}>
                  Page-view and engagement metrics (no PII).
                </span>
              </span>
            </label>
            <label className="flex items-start gap-3" data-testid="cookie-pref-marketing">
              <input
                type="checkbox"
                checked={prefs.marketing}
                onChange={(e) => setPrefs({ ...prefs, marketing: e.target.checked })}
              />
              <span>
                <strong style={{ color: "#fff" }}>Marketing</strong>
                <span style={{ color: "#AAB6C4", display: "block" }}>
                  Personalised concierge follow-up and campaign attribution.
                </span>
              </span>
            </label>
          </div>
          <div className="mt-5 flex flex-wrap gap-2 justify-end">
            <button
              onClick={rejectAll}
              data-testid="cookie-customize-reject-btn"
              className="oce-btn oce-btn--outline"
              style={{ borderColor: "#E6EEF5", color: "#E6EEF5" }}
            >
              Reject all
            </button>
            <button
              onClick={savePrefs}
              data-testid="cookie-customize-save-btn"
              className="oce-btn oce-btn--gold"
            >
              Save preferences
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
