// Cookie-consent helpers (localStorage-based, no third-party trackers loaded
// until the user opts in). Used by CookieBanner.
const KEY = "oce.cookie.consent.v1";

export const DEFAULT_CONSENT = {
  necessary: true,
  analytics: false,
  marketing: false,
  decidedAt: null,
};

export function readConsent() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_CONSENT, ...parsed };
  } catch {
    return null;
  }
}

export function writeConsent(consent) {
  const payload = {
    ...DEFAULT_CONSENT,
    ...consent,
    necessary: true,
    decidedAt: new Date().toISOString(),
  };
  localStorage.setItem(KEY, JSON.stringify(payload));
  window.dispatchEvent(new CustomEvent("oce-consent-changed", { detail: payload }));
  return payload;
}

export function clearConsent() {
  localStorage.removeItem(KEY);
  window.dispatchEvent(new CustomEvent("oce-consent-changed", { detail: null }));
}
