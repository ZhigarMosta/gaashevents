"""Offline Casino Events backend tests"""
import os
import requests
import pytest

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://fastapi-data-layer.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"


# --- Health & catalog --------------------------------------------------------
def test_health():
    r = requests.get(f"{API}/health", timeout=20)
    assert r.status_code == 200
    assert r.json().get("status") == "ok"


def test_packages_list():
    r = requests.get(f"{API}/packages", timeout=20)
    assert r.status_code == 200
    data = r.json()
    assert isinstance(data, list) and len(data) == 5
    for p in data:
        for k in ("id", "name", "format", "price_min", "price_max", "tags"):
            assert k in p


def test_venues_list():
    r = requests.get(f"{API}/venues", timeout=20)
    assert r.status_code == 200
    data = r.json()
    assert len(data) == 4
    names = {v["name"] for v in data}
    expected = {"Bergen Hall", "Hudson Heritage Hall", "Pacific View Loft", "Lincoln Lodge"}
    assert expected.issubset(names), f"Missing venues: {expected - names}"


@pytest.mark.parametrize("path", ["itineraries", "attendee-profiles", "sponsor-tiers", "case-studies"])
def test_other_catalog_non_empty(path):
    r = requests.get(f"{API}/{path}", timeout=20)
    assert r.status_code == 200
    assert isinstance(r.json(), list) and len(r.json()) > 0


def test_package_detail_and_404():
    pkgs = requests.get(f"{API}/packages", timeout=20).json()
    pid = pkgs[0]["id"]
    r = requests.get(f"{API}/packages/{pid}", timeout=20)
    assert r.status_code == 200
    assert r.json()["id"] == pid
    r2 = requests.get(f"{API}/packages/nope-xyz", timeout=20)
    assert r2.status_code == 404


# --- ROI ---------------------------------------------------------------------
def test_roi_calculate():
    payload = {
        "guest_count": 200, "avg_ticket": 125,
        "avg_donation_rate": 0.2, "avg_donation_amount": 300,
        "sponsorships": [15000, 7500], "package_cost": 24000,
        "staffing_cost": 9000, "venue_fee": 0,
        "catering_per_guest": 30, "overhead_pct": 0.1,
    }
    r = requests.post(f"{API}/roi/calculate", json=payload, timeout=20)
    assert r.status_code == 200
    d = r.json()
    assert d["ticket_revenue"] == 25000
    assert d["donation_revenue"] == 12000
    assert d["sponsorship_revenue"] == 22500
    assert d["gross_revenue"] == 59500
    assert "roi_pct" in d
    assert isinstance(d["break_even_guests"], int)


def test_roi_validation_donation_rate_out_of_range():
    payload = {"guest_count": 100, "avg_donation_rate": 2}
    r = requests.post(f"{API}/roi/calculate", json=payload, timeout=20)
    assert r.status_code == 422


# --- Matchboard --------------------------------------------------------------
def test_matchboard_score():
    venues = requests.get(f"{API}/venues", timeout=20).json()
    pkgs = requests.get(f"{API}/packages", timeout=20).json()
    body = {"venue_id": venues[0]["id"], "package_id": pkgs[0]["id"]}
    r = requests.post(f"{API}/matchboard/score", json=body, timeout=20)
    assert r.status_code == 200
    d = r.json()
    assert 0 <= d["score"] <= 1
    bk = d["breakdown"]
    for k in ("capacity_match", "tag_overlap", "logistics_fit", "travel_suitability", "budget_fit"):
        assert k in bk


def test_matchboard_top():
    body = {"weights": {"guest_experience": 0.5, "logistics_ease": 0.3, "budget": 0.2}, "limit": 5}
    r = requests.post(f"{API}/matchboard/top", json=body, timeout=20)
    assert r.status_code == 200
    matches = r.json()["matches"]
    assert len(matches) <= 5
    # Sorted descending
    scores = [m["score"] for m in matches]
    assert scores == sorted(scores, reverse=True)


# --- Sponsor sim -------------------------------------------------------------
def test_sponsor_simulator():
    tiers = requests.get(f"{API}/sponsor-tiers", timeout=20).json()
    body = {
        "guest_count": 200, "avg_ticket": 125,
        "avg_donation_rate": 0.2, "avg_donation_amount": 300,
        "package_cost": 24000, "staffing_cost": 9000,
        "venue_fee": 0, "catering_per_guest": 30,
        "selected_tier_ids": [tiers[0]["id"]],
    }
    r = requests.post(f"{API}/sponsor-simulator", json=body, timeout=20)
    assert r.status_code == 200
    d = r.json()
    assert "net_to_charity" in d
    assert len(d["per_tier"]) == 1


# --- Bookings & Leads --------------------------------------------------------
def test_create_booking_and_list():
    body = {"organizer_name": "TEST_Org", "organizer_email": "test_org@example.com",
            "attendees_estimate": 150}
    r = requests.post(f"{API}/bookings", json=body, timeout=20)
    assert r.status_code == 201
    d = r.json()
    assert "id" in d and d["status"] == "received"
    bid = d["id"]
    r2 = requests.get(f"{API}/bookings", timeout=20)
    assert r2.status_code == 200
    ids = [b["id"] for b in r2.json()]
    assert bid in ids


def test_booking_validation_missing_email():
    body = {"organizer_name": "X"}
    r = requests.post(f"{API}/bookings", json=body, timeout=20)
    assert r.status_code == 422


def test_booking_validation_bad_email():
    body = {"organizer_name": "X", "organizer_email": "not-an-email"}
    r = requests.post(f"{API}/bookings", json=body, timeout=20)
    assert r.status_code == 422


def test_lead_create():
    r = requests.post(f"{API}/leads", json={"email": "lead@example.com", "name": "Lead"}, timeout=20)
    assert r.status_code == 201
    assert "id" in r.json()
