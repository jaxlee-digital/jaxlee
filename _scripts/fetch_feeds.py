#!/usr/bin/env python3
"""Fetch feeds listed in _data/following.yml into _data/feed_items.json.

Stdlib only (runs on a bare GitHub Actions runner or the OptiPlex).
Stores headline metadata only: title, link, date, source. No article text.

Usage:  python3 _scripts/fetch_feeds.py
"""
import json
import re
import sys
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "_data" / "following.yml"
OUT = ROOT / "_data" / "feed_items.json"
PER_FEED = 10        # newest N items kept per feed
TOTAL = 75           # cap on items written
MAX_BYTES = 5_000_000
UA = "jaxleedigital-feed-reader/1.0 (+https://jaxleedigital.com/apps/following/)"


def load_feeds():
    """Minimal parser for the flat list in following.yml (avoids a PyYAML dep)."""
    feeds, cur = [], None
    for raw in SRC.read_text(encoding="utf-8").splitlines():
        line = raw.split(" #", 1)[0].rstrip() if not raw.lstrip().startswith("#") else ""
        if not line.strip() or line.strip() == "feeds:":
            continue
        m = re.match(r'^\s*(-\s+)?([a-z_]+):\s*(.*)$', line)
        if not m:
            continue
        if m.group(1):
            cur = {}
            feeds.append(cur)
        if cur is not None:
            cur[m.group(2)] = m.group(3).strip().strip('"').strip("'")
    return [f for f in feeds if f.get("feed")]


def local(tag):
    return tag.rsplit("}", 1)[-1].lower()


def child(el, *names):
    for c in el:
        if local(c.tag) in names:
            return c
    return None


def text(el):
    return "".join(el.itertext()).strip() if el is not None else ""


def parse_date(s):
    s = (s or "").strip()
    if not s:
        return None
    try:
        d = parsedate_to_datetime(s)
    except (TypeError, ValueError):
        try:
            d = datetime.fromisoformat(s.replace("Z", "+00:00"))
        except ValueError:
            return None
    if d.tzinfo is None:
        d = d.replace(tzinfo=timezone.utc)
    return d.astimezone(timezone.utc)


def safe_link(u):
    u = (u or "").strip()
    return u if u.startswith(("https://", "http://")) else ""


def clean(s, n=200):
    s = re.sub(r"<[^>]+>", "", s or "")
    s = re.sub(r"\s+", " ", s).strip()
    return s[: n - 1] + "…" if len(s) > n else s


def parse(xml_bytes):
    root = ET.fromstring(xml_bytes)
    items = []
    for el in root.iter():
        kind = local(el.tag)
        if kind == "item":  # RSS 2.0 / RSS 1.0
            link = text(child(el, "link")) or text(child(el, "guid"))
            date = text(child(el, "pubdate", "date", "updated", "published"))
        elif kind == "entry":  # Atom
            link = ""
            for c in el:
                if local(c.tag) == "link" and c.get("rel", "alternate") == "alternate":
                    link = c.get("href", "")
                    break
            date = text(child(el, "published", "updated"))
        else:
            continue
        title = clean(text(child(el, "title")))
        link = safe_link(link)
        if title and link:
            items.append({"title": title, "link": link, "date": parse_date(date)})
    return items


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=20) as r:
        return r.read(MAX_BYTES)


def main():
    feeds = load_feeds()
    out, errors = [], []
    for f in feeds:
        try:
            items = parse(fetch(f["feed"]))
        except Exception as e:  # one bad feed must not sink the run
            errors.append({"name": f.get("name", f["feed"]), "error": type(e).__name__})
            print(f"WARN {f['feed']}: {e}", file=sys.stderr)
            continue
        items.sort(key=lambda i: i["date"] or datetime.min.replace(tzinfo=timezone.utc), reverse=True)
        for i in items[:PER_FEED]:
            out.append({
                "title": i["title"],
                "link": i["link"],
                "date": i["date"].strftime("%Y-%m-%dT%H:%M:%SZ") if i["date"] else None,
                "source": f.get("name", ""),
                "source_url": safe_link(f.get("site", "")),
                "tag": f.get("tag", ""),
            })
    out.sort(key=lambda i: i["date"] or "", reverse=True)
    data = {
        "updated": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "count": len(out[:TOTAL]),
        "errors": errors,
        "items": out[:TOTAL],
    }
    # Only rewrite when content changed, so the bot doesn't commit timestamp-only churn.
    if OUT.exists():
        old = json.loads(OUT.read_text(encoding="utf-8"))
        if old.get("items") == data["items"] and old.get("errors") == data["errors"]:
            print("No changes.")
            return
    OUT.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Wrote {data['count']} items from {len(feeds)} feeds ({len(errors)} errors).")


if __name__ == "__main__":
    main()
