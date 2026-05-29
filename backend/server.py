"""
Offline Casino Events — FastAPI backend (SQLite).
Concierge casino entertainment for North American fundraising events.
"""
from fastapi import FastAPI, APIRouter, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator
from typing import List, Optional, Dict, Any
from datetime import datetime, timezone
from pathlib import Path
from dotenv import load_dotenv
import sqlite3
import json
import math
import os
import re
import uuid
import logging

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

DB_PATH = ROOT_DIR / "data.db"
SEED_DIR = ROOT_DIR / "seed"

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s — %(message)s")
log = logging.getLogger("oce")

# -----------------------------------------------------------------------------
# DB helpers
# -----------------------------------------------------------------------------
def get_conn() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def _row_to_obj(row: sqlite3.Row, json_fields: List[str]) -> Dict[str, Any]:
    d = dict(row)
    for f in json_fields:
        if f in d and d[f] is not None:
            try:
                d[f] = json.loads(d[f])
            except (TypeError, json.JSONDecodeError):
                pass
    return d


def init_db() -> None:
    with get_conn() as conn:
        c = conn.cursor()
        c.executescript(
            """
            CREATE TABLE IF NOT EXISTS packages (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                format TEXT,
                summary TEXT,
                description TEXT,
                price_min REAL,
                price_max REAL,
                currency TEXT DEFAULT 'USD',
                capacity_min INTEGER,
                capacity_max INTEGER,
                included TEXT,
                staffing_estimate TEXT,
                add_ons TEXT,
                compatible_venues TEXT,
                tags TEXT
            );
            CREATE TABLE IF NOT EXISTS venues (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                city TEXT,
                state_province TEXT,
                country TEXT,
                capacity INTEGER,
                indoor INTEGER,
                in_kind_value_usd REAL,
                availability TEXT,
                amenities TEXT,
                permit_notes TEXT,
                tags TEXT,
                price_range TEXT,
                contact TEXT,
                distance_km REAL
            );
            CREATE TABLE IF NOT EXISTS itineraries (
                id TEXT PRIMARY KEY,
                name TEXT,
                timeline TEXT
            );
            CREATE TABLE IF NOT EXISTS attendee_profiles (
                id TEXT PRIMARY KEY,
                label TEXT,
                type TEXT,
                avg_ticket REAL,
                donation_rate REAL,
                avg_donation_usd REAL
            );
            CREATE TABLE IF NOT EXISTS sponsor_tiers (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                price REAL,
                benefits TEXT,
                revenue_share_pct REAL DEFAULT 0
            );
            CREATE TABLE IF NOT EXISTS case_studies (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                date TEXT,
                venue_id TEXT,
                excerpt TEXT,
                content_md TEXT,
                thumbnail_url TEXT,
                metrics TEXT,
                tags TEXT
            );
            CREATE TABLE IF NOT EXISTS bookings (
                id TEXT PRIMARY KEY,
                organizer_name TEXT NOT NULL,
                organizer_email TEXT NOT NULL,
                phone TEXT,
                event_date TEXT,
                venue_id TEXT,
                package_id TEXT,
                attendees_estimate INTEGER,
                target_raise REAL,
                sponsor_tier_id TEXT,
                staffing_matrix TEXT,
                notes TEXT,
                locale TEXT,
                opt_in_marketing INTEGER DEFAULT 0,
                created_at TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS leads (
                id TEXT PRIMARY KEY,
                email TEXT NOT NULL,
                name TEXT,
                source TEXT,
                payload TEXT,
                created_at TEXT NOT NULL
            );
            """
        )
        conn.commit()


def _insert_many(conn: sqlite3.Connection, table: str, rows: List[Dict[str, Any]], json_fields: List[str]) -> None:
    if not rows:
        return
    cols = list(rows[0].keys())
    placeholders = ",".join(["?"] * len(cols))
    sql = f"INSERT OR REPLACE INTO {table} ({','.join(cols)}) VALUES ({placeholders})"
    payload = []
    for r in rows:
        vals = []
        for c in cols:
            v = r.get(c)
            if c in json_fields and not isinstance(v, (str, type(None))):
                v = json.dumps(v)
            vals.append(v)
        payload.append(vals)
    conn.executemany(sql, payload)


def seed_db() -> None:
    """Seed DB from /app/backend/seed/*.json if tables empty."""
    with get_conn() as conn:
        cur = conn.cursor()
        cur.execute("SELECT COUNT(*) FROM packages")
        if cur.fetchone()[0] > 0:
            log.info("DB already seeded — skipping")
            return

        def load(name: str) -> list:
            f = SEED_DIR / name
            if not f.exists():
                return []
            return json.loads(f.read_text(encoding="utf-8"))

        _insert_many(conn, "packages", load("packages.json"),
                     ["included", "staffing_estimate", "add_ons", "compatible_venues", "tags"])
        _insert_many(conn, "venues", load("venues.json"),
                     ["availability", "amenities", "tags", "price_range", "contact"])
        _insert_many(conn, "itineraries", load("itineraries.json"), ["timeline"])
        _insert_many(conn, "attendee_profiles", load("attendee_profiles.json"), [])
        _insert_many(conn, "sponsor_tiers", load("sponsor_tiers.json"), ["benefits"])
        _insert_many(conn, "case_studies", load("case_studies.json"), ["metrics", "tags"])
        conn.commit()
        log.info("Seed complete")


# -----------------------------------------------------------------------------
# Strict email validator (mirrors frontend rules)
# -----------------------------------------------------------------------------
_LOCAL_RE = re.compile(r"^[A-Za-z0-9._+\-]+$")
_LABEL_RE = re.compile(r"^[A-Za-z0-9-]+$")
_TLD_RE = re.compile(r"^[A-Za-z]+$")


def validate_strict_email(value: str) -> str:
    v = (value or "").strip()
    if not v:
        raise ValueError("Email is required.")
    if any(ch.isspace() for ch in v):
        raise ValueError("Spaces are not allowed in email.")
    if len(v) > 254:
        raise ValueError("Email must be 254 characters or fewer.")
    if v.count("@") != 1:
        raise ValueError('Email must contain exactly one "@" symbol.')
    local, domain = v.split("@")
    if not local:
        raise ValueError("Local part cannot be empty.")
    if len(local) > 64:
        raise ValueError("Local part must be 64 characters or fewer.")
    if not domain:
        raise ValueError("Domain cannot be empty.")
    if not _LOCAL_RE.match(local):
        raise ValueError("Local part contains forbidden characters.")
    if local.startswith(".") or local.endswith("."):
        raise ValueError("Local part cannot start or end with a dot.")
    if ".." in local:
        raise ValueError("Consecutive dots are not allowed in local part.")
    if domain.startswith(".") or domain.endswith("."):
        raise ValueError("Domain cannot start or end with a dot.")
    if ".." in domain:
        raise ValueError("Consecutive dots are not allowed in domain.")
    labels = domain.split(".")
    if len(labels) < 2:
        raise ValueError("Domain must include a top-level domain (TLD).")
    for lab in labels[:-1]:
        if not lab:
            raise ValueError("Empty domain label is not allowed.")
        if not _LABEL_RE.match(lab):
            raise ValueError("Domain may contain only Latin letters, digits and hyphens.")
        if lab.startswith("-") or lab.endswith("-"):
            raise ValueError("Domain label cannot start or end with a hyphen.")
    tld = labels[-1]
    if not _TLD_RE.match(tld):
        raise ValueError("TLD must contain Latin letters only.")
    if len(tld) < 2 or len(tld) > 24:
        raise ValueError("TLD length must be between 2 and 24 characters.")
    return v


# -----------------------------------------------------------------------------
# Schemas
# -----------------------------------------------------------------------------
class BookingIn(BaseModel):
    organizer_name: str = Field(..., min_length=1)
    organizer_email: str
    phone: Optional[str] = None
    event_date: Optional[str] = None
    venue_id: Optional[str] = None
    package_id: Optional[str] = None
    attendees_estimate: Optional[int] = Field(None, ge=0)
    target_raise: Optional[float] = Field(None, ge=0)
    sponsor_tier_id: Optional[str] = None
    staffing_matrix: Optional[Dict[str, Any]] = None
    notes: Optional[str] = None
    locale: Optional[str] = "en-US"
    opt_in_marketing: Optional[bool] = False

    @field_validator("organizer_email")
    @classmethod
    def _validate_email(cls, v: str) -> str:
        return validate_strict_email(v)


class LeadIn(BaseModel):
    email: str
    name: Optional[str] = None
    source: Optional[str] = "sponsor_pack"
    payload: Optional[Dict[str, Any]] = None

    @field_validator("email")
    @classmethod
    def _validate_email(cls, v: str) -> str:
        return validate_strict_email(v)


class ROIInput(BaseModel):
    guest_count: int = Field(..., ge=0)
    avg_ticket: float = Field(0, ge=0)
    avg_donation_rate: float = Field(0, ge=0, le=1)
    avg_donation_amount: float = Field(0, ge=0)
    sponsorships: List[float] = Field(default_factory=list)
    package_cost: float = Field(0, ge=0)
    staffing_cost: float = Field(0, ge=0)
    venue_fee: float = Field(0, ge=0)
    catering_per_guest: float = Field(0, ge=0)
    overhead_pct: float = Field(0, ge=0, le=1)


class MatchWeights(BaseModel):
    guest_experience: float = 0.4
    logistics_ease: float = 0.3
    budget: float = 0.3


class MatchInput(BaseModel):
    venue_id: str
    package_id: str
    weights: MatchWeights = MatchWeights()
    max_distance_km: float = 200.0


class MatchTopInput(BaseModel):
    weights: MatchWeights = MatchWeights()
    max_distance_km: float = 200.0
    venue_ids: Optional[List[str]] = None
    package_ids: Optional[List[str]] = None
    limit: int = 8


class SponsorSimInput(BaseModel):
    guest_count: int = Field(..., ge=0)
    avg_ticket: float = Field(0, ge=0)
    avg_donation_rate: float = Field(0, ge=0, le=1)
    avg_donation_amount: float = Field(0, ge=0)
    package_cost: float = Field(0, ge=0)
    staffing_cost: float = Field(0, ge=0)
    venue_fee: float = Field(0, ge=0)
    catering_per_guest: float = Field(0, ge=0)
    selected_tier_ids: List[str] = Field(default_factory=list)


# -----------------------------------------------------------------------------
# Pure calculator helpers
# -----------------------------------------------------------------------------
def round2(x: float) -> float:
    return round(float(x) + 0.0, 2)


def calc_roi(inp: ROIInput) -> Dict[str, Any]:
    ticket_revenue = inp.guest_count * inp.avg_ticket
    donation_revenue = inp.guest_count * inp.avg_donation_rate * inp.avg_donation_amount
    sponsorship_revenue = sum(inp.sponsorships)
    gross_revenue = ticket_revenue + donation_revenue + sponsorship_revenue

    catering = inp.catering_per_guest * inp.guest_count
    base_costs = inp.package_cost + inp.staffing_cost + inp.venue_fee + catering
    overhead = inp.overhead_pct * gross_revenue
    total_costs = base_costs + overhead

    net_revenue = gross_revenue - total_costs
    roi_pct = (net_revenue / total_costs * 100.0) if total_costs > 0 else 0.0
    if inp.avg_ticket > 0:
        break_even_guests = max(0, math.ceil((total_costs - sponsorship_revenue) / inp.avg_ticket))
    else:
        break_even_guests = 0
    return {
        "ticket_revenue": round2(ticket_revenue),
        "donation_revenue": round2(donation_revenue),
        "sponsorship_revenue": round2(sponsorship_revenue),
        "gross_revenue": round2(gross_revenue),
        "catering_cost": round2(catering),
        "overhead_cost": round2(overhead),
        "total_costs": round2(total_costs),
        "net_revenue": round2(net_revenue),
        "roi_pct": round2(roi_pct),
        "break_even_guests": break_even_guests,
    }


def _jaccard(a: List[str], b: List[str]) -> float:
    sa, sb = set(a or []), set(b or [])
    if not sa and not sb:
        return 0.0
    union = sa | sb
    if not union:
        return 0.0
    return len(sa & sb) / len(union)


def _clamp(x: float, lo: float = 0.0, hi: float = 1.0) -> float:
    return max(lo, min(hi, x))


def match_score(venue: Dict[str, Any], pkg: Dict[str, Any], weights: MatchWeights, max_distance_km: float) -> Dict[str, Any]:
    cap = venue.get("capacity") or 0
    cmin = pkg.get("capacity_min") or 0
    cmax = pkg.get("capacity_max") or max(cmin, cap or 1)
    if cmax > cmin:
        capacity_match = _clamp((cap - cmin) / max(1, (cmax - cmin)))
    else:
        capacity_match = 1.0 if cap >= cmin else 0.0
    if cap < cmin:
        capacity_match = 0.0

    tag_overlap = _jaccard(venue.get("tags") or [], pkg.get("tags") or [])

    permit = (venue.get("permit_notes") or "").lower()
    logistics_penalty = 0.0
    if "permit required" in permit:
        logistics_penalty += 0.15
    if "no alcohol" in permit:
        logistics_penalty += 0.05
    logistics_fit = _clamp(1.0 - logistics_penalty)

    dist = venue.get("distance_km") or 0.0
    travel = _clamp(1.0 - (dist / max_distance_km)) if max_distance_km > 0 else 1.0

    pr = venue.get("price_range") or {}
    p_min, p_max = pr.get("min"), pr.get("max")
    pkg_mid = ((pkg.get("price_min") or 0) + (pkg.get("price_max") or 0)) / 2 or 0
    if p_min is None or p_max is None or pkg_mid == 0:
        budget_fit = 0.8
    elif p_min <= pkg_mid <= p_max:
        budget_fit = 1.0
    else:
        spread = max(1.0, p_max - p_min)
        delta = min(abs(pkg_mid - p_min), abs(pkg_mid - p_max)) / spread
        budget_fit = _clamp(1.0 - delta)

    # Normalize weights
    w_total = max(1e-9, weights.guest_experience + weights.logistics_ease + weights.budget)
    w_ge = weights.guest_experience / w_total
    w_log = weights.logistics_ease / w_total
    w_bud = weights.budget / w_total

    # guest_experience proxy combines capacity_match + tag_overlap
    ge_score = 0.6 * capacity_match + 0.4 * tag_overlap
    log_score = 0.6 * logistics_fit + 0.4 * travel
    score = w_ge * ge_score + w_log * log_score + w_bud * budget_fit
    return {
        "score": round(score, 4),
        "breakdown": {
            "capacity_match": round(capacity_match, 4),
            "tag_overlap": round(tag_overlap, 4),
            "logistics_fit": round(logistics_fit, 4),
            "travel_suitability": round(travel, 4),
            "budget_fit": round(budget_fit, 4),
        },
    }


# -----------------------------------------------------------------------------
# FastAPI app
# -----------------------------------------------------------------------------
app = FastAPI(title="Offline Casino Events API", version="1.0.0")
api = APIRouter(prefix="/api")


@app.on_event("startup")
def _startup() -> None:
    init_db()
    seed_db()


@api.get("/")
def root():
    return {"service": "offline-casino-events", "status": "ok"}


@api.get("/health")
def health():
    with get_conn() as conn:
        n = conn.execute("SELECT COUNT(*) FROM packages").fetchone()[0]
    return {"status": "ok", "packages": n, "time": datetime.now(timezone.utc).isoformat()}


# --- Catalog endpoints --------------------------------------------------------
PACKAGE_JSON = ["included", "staffing_estimate", "add_ons", "compatible_venues", "tags"]
VENUE_JSON = ["availability", "amenities", "tags", "price_range", "contact"]
ITIN_JSON = ["timeline"]
TIER_JSON = ["benefits"]
CASE_JSON = ["metrics", "tags"]


def _list(table: str, json_fields: List[str]) -> List[Dict[str, Any]]:
    with get_conn() as conn:
        rows = conn.execute(f"SELECT * FROM {table}").fetchall()
    return [_row_to_obj(r, json_fields) for r in rows]


def _get(table: str, item_id: str, json_fields: List[str]) -> Dict[str, Any]:
    with get_conn() as conn:
        row = conn.execute(f"SELECT * FROM {table} WHERE id = ?", (item_id,)).fetchone()
    if not row:
        raise HTTPException(404, f"{table[:-1]} '{item_id}' not found")
    return _row_to_obj(row, json_fields)


@api.get("/packages")
def list_packages():
    return _list("packages", PACKAGE_JSON)


@api.get("/packages/{pid}")
def get_package(pid: str):
    return _get("packages", pid, PACKAGE_JSON)


@api.get("/venues")
def list_venues():
    return _list("venues", VENUE_JSON)


@api.get("/venues/{vid}")
def get_venue(vid: str):
    return _get("venues", vid, VENUE_JSON)


@api.get("/itineraries")
def list_itineraries():
    return _list("itineraries", ITIN_JSON)


@api.get("/itineraries/{iid}")
def get_itinerary(iid: str):
    return _get("itineraries", iid, ITIN_JSON)


@api.get("/attendee-profiles")
def list_attendee_profiles():
    return _list("attendee_profiles", [])


@api.get("/sponsor-tiers")
def list_sponsor_tiers():
    return _list("sponsor_tiers", TIER_JSON)


@api.get("/sponsor-tiers/{tid}")
def get_sponsor_tier(tid: str):
    return _get("sponsor_tiers", tid, TIER_JSON)


@api.get("/case-studies")
def list_case_studies():
    return _list("case_studies", CASE_JSON)


@api.get("/case-studies/{cid}")
def get_case_study(cid: str):
    return _get("case_studies", cid, CASE_JSON)


# --- Bookings & leads ---------------------------------------------------------
@api.post("/bookings", status_code=201)
def create_booking(b: BookingIn):
    bid = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    with get_conn() as conn:
        conn.execute(
            """INSERT INTO bookings (id, organizer_name, organizer_email, phone, event_date,
                venue_id, package_id, attendees_estimate, target_raise, sponsor_tier_id,
                staffing_matrix, notes, locale, opt_in_marketing, created_at)
               VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)""",
            (bid, b.organizer_name, b.organizer_email, b.phone, b.event_date,
             b.venue_id, b.package_id, b.attendees_estimate, b.target_raise, b.sponsor_tier_id,
             json.dumps(b.staffing_matrix) if b.staffing_matrix else None,
             b.notes, b.locale, 1 if b.opt_in_marketing else 0, now),
        )
        conn.commit()
    return {"id": bid, "created_at": now, "status": "received"}


@api.get("/bookings")
def list_bookings():
    with get_conn() as conn:
        rows = conn.execute("SELECT * FROM bookings ORDER BY created_at DESC").fetchall()
    return [_row_to_obj(r, ["staffing_matrix"]) for r in rows]


@api.post("/leads", status_code=201)
def create_lead(l: LeadIn):
    lid = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    with get_conn() as conn:
        conn.execute(
            "INSERT INTO leads (id,email,name,source,payload,created_at) VALUES (?,?,?,?,?,?)",
            (lid, l.email, l.name, l.source, json.dumps(l.payload) if l.payload else None, now),
        )
        conn.commit()
    return {"id": lid, "created_at": now, "status": "received"}


# --- Calculators --------------------------------------------------------------
@api.post("/roi/calculate")
def roi_calculate(inp: ROIInput):
    return calc_roi(inp)


@api.post("/matchboard/score")
def matchboard_score(inp: MatchInput):
    venue = _get("venues", inp.venue_id, VENUE_JSON)
    pkg = _get("packages", inp.package_id, PACKAGE_JSON)
    res = match_score(venue, pkg, inp.weights, inp.max_distance_km)
    return {"venue_id": inp.venue_id, "package_id": inp.package_id, **res}


@api.post("/matchboard/top")
def matchboard_top(inp: MatchTopInput):
    venues = _list("venues", VENUE_JSON)
    pkgs = _list("packages", PACKAGE_JSON)
    if inp.venue_ids:
        venues = [v for v in venues if v["id"] in inp.venue_ids]
    if inp.package_ids:
        pkgs = [p for p in pkgs if p["id"] in inp.package_ids]
    results = []
    for v in venues:
        for p in pkgs:
            r = match_score(v, p, inp.weights, inp.max_distance_km)
            results.append({
                "venue_id": v["id"], "venue_name": v["name"],
                "package_id": p["id"], "package_name": p["name"],
                **r,
            })
    results.sort(key=lambda x: x["score"], reverse=True)
    return {"matches": results[: max(1, inp.limit)]}


@api.post("/sponsor-simulator")
def sponsor_simulator(inp: SponsorSimInput):
    with get_conn() as conn:
        rows = conn.execute("SELECT * FROM sponsor_tiers").fetchall()
    tiers = {r["id"]: _row_to_obj(r, TIER_JSON) for r in rows}
    selected = [tiers[t] for t in inp.selected_tier_ids if t in tiers]

    sponsorship_prices = [float(t.get("price") or 0) for t in selected]
    sponsorship_revenue = sum(sponsorship_prices)

    ticket_revenue = inp.guest_count * inp.avg_ticket
    donation_revenue = inp.guest_count * inp.avg_donation_rate * inp.avg_donation_amount
    gross_revenue = ticket_revenue + donation_revenue + sponsorship_revenue
    catering = inp.catering_per_guest * inp.guest_count
    total_costs = inp.package_cost + inp.staffing_cost + inp.venue_fee + catering

    sponsor_share = sum(float(t.get("price") or 0) * float(t.get("revenue_share_pct") or 0)
                        for t in selected)
    net_to_charity = gross_revenue - total_costs - sponsor_share

    per_tier = []
    for t in selected:
        price = float(t.get("price") or 0)
        share = price * float(t.get("revenue_share_pct") or 0)
        exposure_score = round(price / 1000.0, 2)
        per_tier.append({
            "id": t["id"], "name": t["name"], "price": price,
            "revenue_share_pct": t.get("revenue_share_pct") or 0,
            "sponsor_share_amount": round2(share),
            "exposure_score": exposure_score,
        })

    return {
        "ticket_revenue": round2(ticket_revenue),
        "donation_revenue": round2(donation_revenue),
        "sponsorship_revenue": round2(sponsorship_revenue),
        "gross_revenue": round2(gross_revenue),
        "total_costs": round2(total_costs),
        "sponsor_revenue_share": round2(sponsor_share),
        "net_to_charity": round2(net_to_charity),
        "per_tier": per_tier,
    }


app.include_router(api)

app.add_middleware(
    CORSMiddleware,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
