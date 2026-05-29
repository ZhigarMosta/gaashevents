import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useState, useEffect } from "react";

const NAV = [
  { to: "/event-formats", label: "Event Formats" },
  { to: "/sponsor-tiers", label: "Sponsor Tiers" },
  { to: "/matchboard", label: "Matchboard" },
  { to: "/roi-calculator", label: "ROI Calculator" },
  { to: "/case-studies", label: "Case Studies" },
];

export default function Shell({ children }) {
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  useEffect(() => setOpen(false), [loc.pathname]);

  return (
    <div className="App" data-testid="app-shell">
      <header
        className="sticky top-0 z-40"
        style={{
          background: "rgba(255,255,255,0.92)",
          backdropFilter: "saturate(140%) blur(14px)",
          borderBottom: "1px solid var(--border-soft)",
        }}
      >
        <div className="oce-container flex items-center justify-between" style={{ height: 72 }}>
          <Link
            to="/"
            data-testid="logo-link"
            className="flex items-center gap-2"
            style={{ fontFamily: "var(--font-heading)", fontWeight: 700, fontSize: "1.1rem" }}
          >
            <span
              style={{
                display: "inline-block",
                width: 10,
                height: 10,
                background: "var(--brand-gold)",
                borderRadius: 2,
                transform: "rotate(45deg)",
              }}
            />
            Offline Casino Events
          </Link>

          <nav className="hidden md:flex items-center gap-7" data-testid="primary-nav">
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                data-testid={`nav-${n.to.replace("/", "")}`}
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors ${isActive ? "text-[color:var(--brand-navy)]" : "text-[color:var(--text-secondary)]"}`
                }
                style={({ isActive }) =>
                  isActive
                    ? { borderBottom: "2px solid var(--brand-gold)", paddingBottom: 2 }
                    : { paddingBottom: 2 }
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden md:block">
            <Link
              to="/contact"
              data-testid="header-cta"
              className="oce-btn oce-btn--primary"
            >
              Request Package Quote
            </Link>
          </div>

          <button
            data-testid="mobile-menu-toggle"
            className="md:hidden p-2 rounded"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {open && (
          <div className="md:hidden" style={{ borderTop: "1px solid var(--border-soft)" }}>
            <div className="oce-container py-4 flex flex-col gap-3">
              {NAV.map((n) => (
                <NavLink
                  key={n.to}
                  to={n.to}
                  data-testid={`mobile-nav-${n.to.replace("/", "")}`}
                  className="py-2 text-sm font-medium"
                >
                  {n.label}
                </NavLink>
              ))}
              <Link to="/contact" data-testid="mobile-header-cta" className="oce-btn oce-btn--primary mt-2">
                Request Package Quote
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1" data-testid="main-content">
        {children}
      </main>

      <footer
        className="mt-20"
        style={{ background: "var(--brand-navy)", color: "#E6EEF5", paddingTop: 56, paddingBottom: 32 }}
      >
        <div className="oce-container">
          <div className="grid md:grid-cols-4 gap-10">
            <div className="md:col-span-2">
              <div
                style={{ fontFamily: "var(--font-heading)", fontWeight: 700, fontSize: "1.4rem", color: "#fff" }}
              >
                Offline Casino Events
              </div>
              <p className="mt-3 text-sm" style={{ color: "#AAB6C4", maxWidth: 420 }}>
                Concierge casino entertainment for North American fundraising and charity events —
                editorial hospitality, transparent donor tiers, vetted venues.
              </p>
            </div>
            <div>
              <div className="text-xs uppercase tracking-widest" style={{ color: "var(--brand-gold)" }}>
                Explore
              </div>
              <ul className="mt-3 space-y-2 text-sm" style={{ color: "#AAB6C4" }}>
                {NAV.map((n) => (
                  <li key={n.to}>
                    <Link to={n.to} style={{ color: "#E6EEF5" }} data-testid={`footer-link-${n.to.replace("/", "")}`}>
                      {n.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <div className="text-xs uppercase tracking-widest" style={{ color: "var(--brand-gold)" }}>
                Legal
              </div>
              <ul className="mt-3 space-y-2 text-sm" style={{ color: "#AAB6C4" }}>
                <li>
                  <Link to="/terms" style={{ color: "#E6EEF5" }} data-testid="footer-terms">Terms</Link>
                </li>
                <li>
                  <Link to="/privacy" style={{ color: "#E6EEF5" }} data-testid="footer-privacy">Privacy Policy</Link>
                </li>
                <li>
                  <Link to="/cookies" style={{ color: "#E6EEF5" }} data-testid="footer-cookies">Cookie Policy</Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => window.dispatchEvent(new CustomEvent("oce-open-cookie-settings"))}
                    data-testid="footer-cookie-settings"
                    style={{ background: "none", border: 0, padding: 0, color: "#E6EEF5", cursor: "pointer" }}
                  >
                    Cookie preferences
                  </button>
                </li>
              </ul>
            </div>
          </div>
          <hr
            className="my-8"
            style={{ border: "none", height: 1, background: "rgba(255,255,255,0.08)" }}
          />
          <p className="text-xs" style={{ color: "#AAB6C4" }} data-testid="footer-compliance">
            This is entertainment and fundraising support. No real-money gambling is facilitated on-site.
          </p>
        </div>
      </footer>
    </div>
  );
}
