# Offline Casino Events — PRD

## Original problem statement
"backend только на python sqlite fastapi. Делай всё по спекам, там вся актуальная информация" — user supplied 5 specs (business, content, design, frontend architecture, test) for an Offline Casino Events platform serving North-American fundraising/wedding-weekend organizers. Backend explicitly required FastAPI + SQLite (overriding Mongo template). Frontend stays React (env-bound) following the Preact-aimed design spec.

## Architecture
- **Backend**: FastAPI + SQLite (sqlite3 stdlib), single `server.py`, seed loaded from `/app/backend/seed/*.json` on startup. All routes prefixed `/api`.
- **Frontend**: React (CRA) + react-router-dom + Tailwind utilities + design-token CSS variables (navy #0A2540 / gold #C79A3F, Merriweather + Inter). Pages: Home, SponsorTiers, EventFormats, ROICalculator, Matchboard, CaseStudies, CaseStudyDetail, Booking, Contact + 404.

## User personas
- Fundraising/charity event organizer (primary).
- Sponsor / donor-circle prospect (secondary).

## Core requirements (static)
- Catalog endpoints: packages, venues, itineraries, attendee_profiles, sponsor_tiers, case_studies.
- Lead/booking capture: POST /api/bookings, POST /api/leads.
- Pure calculators: POST /api/roi/calculate, /api/matchboard/score, /api/matchboard/top, /api/sponsor-simulator.
- Editorial hospitality UI honouring design tokens, WCAG-AA contrast, reduced-motion support.

## What's been implemented (2026-02 / iter 1)
- 5 packages, 4 venues, 2 itineraries, 3 attendee profiles, 5 sponsor tiers, 3 case studies seeded.
- All 9 frontend routes wired + Shell layout (sticky header, mobile drawer, navy footer with compliance line).
- Hospitality Matchboard with 3-weight sliders + live recompute.
- ROI calculator with CSV export.
- Sponsor revenue-share simulator with per-tier breakdown.
- Booking 3-step form (+ persisted to SQLite).
- 100% backend tests (17/17), 100% frontend tests pass.

## Prioritized backlog (P0/P1/P2)
- **P1**: Stripe Payment Links per sponsor tier on `/booking` step 3 + Donorbox embed for donations.
- **P1**: Markdown rendering for case-study `content_md` (currently plain whitespace-preserved).
- **P2**: Admin/JWT screen to manage packages, venues, tiers without redeploy.
- **P2**: Locale switcher (en-US ↔ en-CA) with Intl currency/date formatting per spec.
- **P2**: Client-side PDF export for ROI summary (currently CSV only).
- **P2**: JSON-LD per page (LocalBusiness / Service / Event) + sitemap.xml at build time.
- **P3**: StaffingMatrix editable component inside Booking step 2 (currently hidden behind the package estimate).

## Next tasks
1. Wire Stripe Payment Links per sponsor tier (Stripe test key already available in pod env).
2. Add Markdown renderer (lightweight `marked` + sanitisation) for case-study detail.
3. Add /api/admin endpoints + JWT if user wants editable catalog.
