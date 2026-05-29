function PolicyShell({ title, eyebrow, children, testid }) {
  return (
    <article className="oce-container py-16" data-testid={testid}>
      <span className="oce-eyebrow">{eyebrow}</span>
      <h1 className="oce-h1 mt-3">{title}</h1>
      <hr className="oce-gold-rule mt-4" />
      <div
        className="mt-8 space-y-5"
        style={{ color: "var(--text-secondary)", lineHeight: 1.7, maxWidth: "72ch" }}
      >
        {children}
      </div>
    </article>
  );
}

export function Privacy() {
  return (
    <PolicyShell title="Privacy Policy" eyebrow="Legal · Privacy" testid="privacy-page">
      <p>
        Offline Casino Events ("we", "us") collects the information you submit through booking,
        sponsor-pack and lead-capture forms — namely your name, organisation, email address, phone
        number, event date, attendee estimates and any notes you share. We use this information
        solely to respond to your enquiry, prepare a concierge quote and operate your event.
      </p>
      <p>
        <strong>What we never do:</strong> sell your data, share it with advertising networks
        without explicit opt-in, or use it for profiling beyond fundraising operations.
      </p>
      <p>
        <strong>Storage:</strong> form submissions are stored in our operations database for up to
        24 months from the last interaction. You may request export or deletion at any time by
        emailing <code>privacy@offline-casino-events.example</code>.
      </p>
      <p>
        <strong>Your rights:</strong> access, correction, deletion, portability and the right to
        withdraw consent (GDPR / CCPA / PIPEDA aligned).
      </p>
      <p>
        Questions? Reach the concierge desk at{" "}
        <code>privacy@offline-casino-events.example</code>.
      </p>
    </PolicyShell>
  );
}

export function CookiePolicy() {
  const openSettings = () =>
    window.dispatchEvent(new CustomEvent("oce-open-cookie-settings"));
  return (
    <PolicyShell title="Cookie Policy" eyebrow="Legal · Cookies" testid="cookie-policy-page">
      <p>
        We use a minimal set of cookies and similar technologies. They fall into three categories:
      </p>
      <ul style={{ listStyle: "disc", paddingLeft: 20 }}>
        <li>
          <strong>Necessary</strong> — session, security and consent state. Always on; required
          for the site to function.
        </li>
        <li>
          <strong>Analytics</strong> — aggregated page-view and engagement metrics. No personal
          identifiers are sent.
        </li>
        <li>
          <strong>Marketing</strong> — campaign attribution for concierge follow-up. Loaded only
          with your explicit consent.
        </li>
      </ul>
      <p>
        You can change your choices at any time using the button below. Rejecting analytics and
        marketing will not affect access to the site.
      </p>
      <button
        onClick={openSettings}
        className="oce-btn oce-btn--primary"
        data-testid="open-cookie-settings"
      >
        Manage cookie preferences
      </button>
    </PolicyShell>
  );
}

export function Terms() {
  return (
    <PolicyShell title="Terms of Service" eyebrow="Legal · Terms" testid="terms-page">
      <p>
        These Terms govern your use of the Offline Casino Events website and concierge booking
        platform. By submitting any form, you confirm that you are authorised to make enquiries on
        behalf of your organisation.
      </p>
      <p>
        <strong>Service scope.</strong> We provide casino-themed entertainment, hospitality and
        concierge planning for fundraising and charity events in North America. We do not
        facilitate real-money gambling on-site; all play is entertainment-only.
      </p>
      <p>
        <strong>Quotes and bookings.</strong> Quotes are valid for 30 days and become binding only
        after a signed agreement and deposit. We reserve the right to decline bookings that breach
        local permits or our anti-corruption policy.
      </p>
      <p>
        <strong>Liability.</strong> Our liability is limited to fees actually paid for the engaged
        event. We are not liable for indirect or consequential damages including loss of donor
        revenue.
      </p>
      <p>
        <strong>Payments.</strong> Payment links are hosted by Stripe or Donorbox. We never see or
        store card data.
      </p>
      <p>
        <strong>Compliance.</strong> This is entertainment and fundraising support. No real-money
        gambling is facilitated on-site.
      </p>
    </PolicyShell>
  );
}
