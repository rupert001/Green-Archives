#!/usr/bin/env python3
"""
THE GREEN ARCHIVES — Animo Repository Sync Tool
Harvester that extracts publications from DLSU Animo Repository,
classifies them via Gemini AI, and writes records to Supabase.
"""

import os
import re
import json
import time
import argparse
from typing import Dict, List, Optional, Any
from urllib.parse import quote
import requests
from bs4 import BeautifulSoup

# ------------------------------------------------------------------------------
# 1. Environment & Constants
# ------------------------------------------------------------------------------

def load_env(path: str):
    if os.path.exists(path):
        with open(path, "r", encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith("#") and "=" in line:
                    k, v = line.split("=", 1)
                    k, v = k.strip(), v.strip().strip('"').strip("'")
                    if k and not os.environ.get(k):
                        os.environ[k] = v

load_env(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".env.local")))

SUPABASE_URL = os.environ.get("NEXT_PUBLIC_SUPABASE_URL", "").rstrip("/")
SUPABASE_KEY = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "")
GEMINI_KEY = os.environ.get("GEMINI_API_KEY", "")
DEFAULT_MODEL = os.environ.get("GEMINI_MODEL", "gemini-3.5-flash-lite")

DISCIPLINES = [
    "Artificial Intelligence and Robotics",
    "Information and Network Security",
    "Databases and Information Systems",
    "Visual Graphics and User Interface",
    "Numerical Analysis and Computation",
    "Systems and Network Architecture",
    "Software Design and Code Compilers",
    "Theoretical Models and Algorithms",
]

ADRIC_LABS = ["BIOL", "CAR", "CITE4D", "CeLT", "CeHCI", "CNIS", "CIVI", "GAME", "HXIL", "TE3D"]

COLLECTIONS = [
    {"dept": "ST", "series": "ETDB", "url": "https://animorepository.dlsu.edu.ph/etdb_softtech/"},
    {"dept": "ST", "series": "ETDM", "url": "https://animorepository.dlsu.edu.ph/etdm_softtech/"},
    {"dept": "ST", "series": "ETDD", "url": "https://animorepository.dlsu.edu.ph/etdd_softtech/"},
    {"dept": "IT", "series": "ETDB", "url": "https://animorepository.dlsu.edu.ph/etdb_infotech/"},
    {"dept": "IT", "series": "ETDM", "url": "https://animorepository.dlsu.edu.ph/etdm_infotech/"},
    {"dept": "IT", "series": "ETDD", "url": "https://animorepository.dlsu.edu.ph/etdd_infotech/"},
    {"dept": "CT", "series": "ETDB", "url": "https://animorepository.dlsu.edu.ph/etdb_comtech/"},
    {"dept": "CT", "series": "ETDM", "url": "https://animorepository.dlsu.edu.ph/etdm_comtech/"},
]

HEADERS = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) TheGreenArchives/1.0"}

# ------------------------------------------------------------------------------
# 2. Metadata Scraper
# ------------------------------------------------------------------------------

def get_field_text(soup: BeautifulSoup, div_id: str, label_prefix: str = "") -> str:
    """Helper to extract text from a metadata block or its child paragraph."""
    div = soup.find("div", id=div_id)
    if not div:
        return ""
    p = div.find("p")
    text = p.text.strip() if p else div.text.strip()
    if label_prefix and text.lower().startswith(label_prefix.lower()):
        text = text[len(label_prefix):].strip()
    return text


def discover_publication_links(series_url: str, max_items: int = 5) -> List[str]:
    """Finds publication links from a collection series index page."""
    try:
        resp = requests.get(series_url, headers=HEADERS, timeout=15)
        if resp.status_code != 200:
            return []
        soup = BeautifulSoup(resp.text, "html.parser")
        slug = series_url.rstrip("/").split("/")[-1]
        links = []
        for a in soup.find_all("a", href=True):
            clean_url = a["href"].split("?")[0].rstrip("/")
            if re.search(rf"/{slug}/\d+$", clean_url) and clean_url not in links:
                links.append(clean_url)
                if len(links) >= max_items:
                    break
        return links
    except Exception as e:
        print(f"  [WARN] Discovery error on {series_url}: {e}")
        return []


def scrape_publication(pub_url: str) -> Optional[Dict[str, Any]]:
    """Extracts all academic metadata from an individual Animo Repository page."""
    try:
        resp = requests.get(pub_url, headers=HEADERS, timeout=15)
        if resp.status_code != 200:
            return None
        soup = BeautifulSoup(resp.content, "html.parser")

        # Title
        title_meta = soup.find("meta", attrs={"name": "bepress_citation_title"})
        title = title_meta.get("content", "").strip() if title_meta else get_field_text(soup, "title")
        if not title:
            return None

        # Abstract
        abs_meta = soup.find("meta", attrs={"name": "description"})
        abstract = abs_meta.get("content", "").strip() if abs_meta else get_field_text(soup, "abstract")
        abstract = re.sub(r"^Abstract(\s*\(English\))?\s*", "", abstract, flags=re.I).strip()

        # Authors
        authors = []
        for meta in soup.find_all("meta", attrs={"name": "bepress_citation_author"}):
            val = meta.get("content", "").strip()
            if val and val not in authors:
                authors.append(val)
        if not authors:
            raw_author = get_field_text(soup, "authors")
            clean_auth = re.sub(r"\b(Author|Follow|De La Salle University)\b", "", raw_author).strip()
            authors = [a.strip() for a in clean_auth.split(",") if a.strip()]

        # Year
        year = 2024
        date_meta = soup.find("meta", attrs={"name": "bepress_citation_date"})
        raw_date = date_meta.get("content", "") if date_meta else get_field_text(soup, "publication_date")
        match_yr = re.search(r"\b(20\d\d)\b", raw_date)
        if match_yr:
            year = int(match_yr.group(1))

        # Panel members with commas
        member_div = soup.find("div", id="panel_member")
        members = ""
        if member_div:
            p = member_div.find("p")
            if p:
                for br in p.find_all("br"):
                    br.replace_with(", ")
                members = re.sub(r"\s*,\s*", ", ", p.text.strip()).strip(", ")
            else:
                members = member_div.text.replace("Defense Panel Member", "").strip()

        return {
            "title": title,
            "abstract": abstract or f"Abstract for {title}.",
            "authors": authors,
            "primary_author": authors[0] if authors else "DLSU Academic Scholar",
            "year": year,
            "degree_name": get_field_text(soup, "degree_name", "Degree Name"),
            "advisor": get_field_text(soup, "advisor1", "Thesis Advisor"),
            "chair": get_field_text(soup, "panel_chair", "Defense Panel Chair"),
            "members": members,
            "embargo_date": get_field_text(soup, "embargo_date", "Embargo Period"),
            "keywords": get_field_text(soup, "keywords", "Keywords"),
        }
    except Exception as e:
        print(f"  [ERROR] Scrape failed for {pub_url}: {e}")
        return None

# ------------------------------------------------------------------------------
# 3. AI Classifier via Google Gemini
# ------------------------------------------------------------------------------

def classify_publication(title: str, abstract: str, model_name: str) -> Dict[str, Optional[str]]:
    """Classifies publication into discipline and research lab via Gemini or heuristic fallback."""
    if not GEMINI_KEY:
        return fallback_classifier(title, abstract)

    prompt = f"""You are an academic classifier for De La Salle University College of Computer Studies.
Classify this paper strictly into one discipline and one AdRIC lab (or null):

Disciplines:
{chr(10).join(f"- {d}" for d in DISCIPLINES)}

AdRIC Labs (or null):
{chr(10).join(f"- {l}" for l in ADRIC_LABS)}

Title: {title}
Abstract: {abstract}

Respond with ONLY valid JSON:
{{"discipline": "Discipline Name", "adric_lab": "LAB_CODE or null"}}"""

    for model in [model_name, "gemini-3.5-flash-lite", "gemini-2.5-flash"]:
        try:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={GEMINI_KEY}"
            resp = requests.post(url, json={
                "contents": [{"parts": [{"text": prompt}]}],
                "generationConfig": {"response_mime_type": "application/json"}
            }, timeout=20)
            if resp.status_code == 200:
                data = json.loads(resp.json()["candidates"][0]["content"]["parts"][0]["text"])
                disc = data.get("discipline", "")
                lab = data.get("adric_lab")
                matched_disc = disc if disc in DISCIPLINES else next((d for d in DISCIPLINES if d.lower() in str(disc).lower()), DISCIPLINES[0])
                matched_lab = str(lab).upper() if lab and str(lab).upper() in ADRIC_LABS else None
                return {"discipline": matched_disc, "adric_lab": matched_lab}
        except Exception:
            continue

    return fallback_classifier(title, abstract)


def fallback_classifier(title: str, abstract: str) -> Dict[str, Optional[str]]:
    """Keyword-based classification fallback."""
    text = f"{title} {abstract}".lower()
    if any(k in text for k in ["robot", "autonomous navigation", "slam"]):
        return {"discipline": "Artificial Intelligence and Robotics", "adric_lab": "CAR"}
    if any(k in text for k in ["filipino", "grammar", "style transfer", "nlp"]):
        return {"discipline": "Artificial Intelligence and Robotics", "adric_lab": "CeLT"}
    if any(k in text for k in ["malware", "phishing", "cryptography", "ddos", "security"]):
        return {"discipline": "Information and Network Security", "adric_lab": "CNIS"}
    if any(k in text for k in ["game engine", "unity", "unreal", "game"]):
        return {"discipline": "Visual Graphics and User Interface", "adric_lab": "GAME"}
    return {"discipline": "Software Design and Code Compilers", "adric_lab": None}

# ------------------------------------------------------------------------------
# 4. Supabase Direct PostgREST Writer
# ------------------------------------------------------------------------------

def supabase_headers() -> Dict[str, str]:
    return {
        "apikey": SUPABASE_KEY,
        "Authorization": f"Bearer {SUPABASE_KEY}",
        "Content-Type": "application/json",
        "Prefer": "return=representation",
    }


def get_existing_id(title: str) -> Optional[str]:
    """Retrieves existing submission_id if title already exists in Supabase."""
    if not SUPABASE_URL or not SUPABASE_KEY:
        return None
    try:
        url = f"{SUPABASE_URL}/rest/v1/submissions?work_title=eq.{quote(title)}&select=submission_id"
        r = requests.get(url, headers=supabase_headers(), timeout=10)
        data = r.json()
        return data[0]["submission_id"] if data else None
    except Exception:
        return None


def get_or_create_author_id(dept: str) -> Optional[str]:
    """Gets a valid student user account ID to satisfy foreign key constraint."""
    if not SUPABASE_URL or not SUPABASE_KEY:
        return None
    try:
        url = f"{SUPABASE_URL}/rest/v1/users?account_role=eq.student&home_dept=eq.{dept}&select=account_id&limit=1"
        r = requests.get(url, headers=supabase_headers(), timeout=10)
        data = r.json()
        if data:
            return data[0]["account_id"]
        # Fallback to any student
        r2 = requests.get(f"{SUPABASE_URL}/rest/v1/users?account_role=eq.student&select=account_id&limit=1", headers=supabase_headers(), timeout=10)
        data2 = r2.json()
        return data2[0]["account_id"] if data2 else None
    except Exception:
        return None


def upsert_publication(item: Dict[str, Any], dept: str, series: str) -> bool:
    """Inserts or updates a publication in public.submissions."""
    if not SUPABASE_URL or not SUPABASE_KEY:
        return False

    title = item["title"]
    existing_id = get_existing_id(title)
    author_roster = "; ".join(item["authors"]) if item.get("authors") else item["primary_author"]
    embargo = item.get("embargo_date") or None
    release_type = "embargoed" if embargo else "immediate"

    # Bachelor's theses (ETDB) never have a lab assigned
    adric_lab = None if series == "ETDB" else item.get("adric_lab")

    if existing_id:
        update_data = {
            "author_name": author_roster,
            "adviser_name": item.get("advisor") or None,
            "panel_chair": item.get("chair") or None,
            "panel_members": item.get("members") or None,
            "keywords": item.get("keywords") or None,
            "embargo_date": embargo,
            "release_type": release_type,
            "adric_lab": adric_lab,
        }
        try:
            url = f"{SUPABASE_URL}/rest/v1/submissions?submission_id=eq.{existing_id}"
            r = requests.patch(url, headers=supabase_headers(), json=update_data, timeout=12)
            if r.status_code in (200, 204):
                print(f"  [UPDATED] {title[:50]}...")
                return True
        except Exception as e:
            print(f"  [WARN] Update error: {e}")
        return False

    author_id = get_or_create_author_id(dept)
    if not author_id:
        print("  [ERROR] No valid student user account found.")
        return False

    # Default degree title by collection level
    degree = item["degree_name"] or {
        "ETDD": "Doctor of Philosophy in Computer Science",
        "ETDM": "Master of Science in Computer Science",
    }.get(series, "Bachelor of Science in Computer Science")

    created_iso = f"{item['year']}-06-01T08:00:00Z"
    record = {
        "student_id": author_id,
        "work_title": title,
        "author_name": author_roster,
        "adviser_name": item.get("advisor") or None,
        "panel_chair": item.get("chair") or None,
        "panel_members": item.get("members") or None,
        "keywords": item.get("keywords") or None,
        "embargo_date": embargo,
        "abstract_text": item["abstract"],
        "discipline": item["discipline"],
        "adric_lab": adric_lab,
        "collection_series": series,
        "degree_name": degree,
        "release_type": release_type,
        "embargo_span": "none",
        "ip_covered": False,
        "review_state": "published",
        "created_on": created_iso,
        "updated_on": created_iso,
    }

    try:
        url = f"{SUPABASE_URL}/rest/v1/submissions"
        r = requests.post(url, headers=supabase_headers(), json=record, timeout=15)
        if r.status_code in (200, 201):
            print(f"  [INSERTED] {title[:50]}...")
            return True
        print(f"  [ERROR] Insert failed ({r.status_code}): {r.text}")
    except Exception as e:
        print(f"  [ERROR] PostgREST request error: {e}")
    return False

# ------------------------------------------------------------------------------
# 5. CLI Controller
# ------------------------------------------------------------------------------

def main():
    parser = argparse.ArgumentParser(description="Synchronize DLSU Animo Repository publications.")
    parser.add_argument("--limit", type=int, default=3, help="Max publications per collection (default: 3).")
    parser.add_argument("--dept", choices=["ST", "IT", "CT"], help="Filter by department.")
    parser.add_argument("--series", choices=["ETDB", "ETDM", "ETDD"], help="Filter by collection series.")
    parser.add_argument("--model", type=str, default=DEFAULT_MODEL, help="Gemini model identifier.")
    parser.add_argument("--dry-run", action="store_true", help="Scrape without writing to database.")
    args = parser.parse_args()

    targets = [t for t in COLLECTIONS if (not args.dept or t["dept"] == args.dept) and (not args.series or t["series"] == args.series)]
    print(f"Sync target: up to {args.limit} publication(s) per collection ({len(targets)} target collections)...")

    total = 0
    for t in targets:
        dept, series, url = t["dept"], t["series"], t["url"]
        links = discover_publication_links(url, max_items=args.limit)
        print(f"\n--> {dept} - {series}: {len(links)} link(s) found.")

        for link in links:
            item = scrape_publication(link)
            if not item:
                continue

            classification = classify_publication(item["title"], item["abstract"], args.model)
            if series == "ETDB":
                classification["adric_lab"] = None
            item.update(classification)

            print(f"  [Paper] {item['title'][:60]}")
            print(f"  [Meta]  {item['primary_author']} | {item['year']} | {item['discipline']} | Lab: {item.get('adric_lab') or 'None'}")

            if not args.dry_run:
                if upsert_publication(item, dept, series):
                    total += 1
            else:
                total += 1
            time.sleep(0.5)

    print(f"\nComplete. Processed {total} publication(s).")


if __name__ == "__main__":
    main()
