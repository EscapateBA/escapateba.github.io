#!/usr/bin/env python3
"""Check a curated set of public pages for changes and bounded textual signals."""
import datetime, hashlib, json, re, urllib.request, urllib.error, urllib.parse, urllib.robotparser
from html.parser import HTMLParser
from pathlib import Path

AGENT = "EscapateBADataCheck/1.0 (+https://escapateba.github.io/)"
URLS = [
    "https://lamejorparrillaentomasjofre.com.ar/",
    "https://santavictoriadejofre.com/",
    "https://www.lalechuzanavarro.com/web2/index.php",
    "https://lacaballeriadekeen.com.ar/",
    "https://www.estanciaelombu.com/es/dias-de-campo/",
]

# Only known first-party pages. Rules are intentionally page-specific; no generic
# scraping of reviews, search results, social media, or personal information.
RULES = {
    "https://lamejorparrillaentomasjofre.com.ar/": ("fronteras", [
        ("menu", "yes", r"\bmenú libre tradicional\b"),
        ("drinkFree", "yes", r"\bbebida libre\b"),
        ("parking", "yes", r"\bestacionamiento gratis\b"),
    ]),
    "https://santavictoriadejofre.com/": ("santa", [
        ("menu", "yes", r"\bmenú (?:fijo )?libre\b"),
    ]),
    "https://www.lalechuzanavarro.com/web2/index.php": ("lechuza", [
        ("drink", "yes", r"\bprecios con bebidas incluidas\b"),
        ("drinkFree", "yes", r"\bbebidas libres durante el almuerzo\b"),
    ]),
    "https://lacaballeriadekeen.com.ar/": ("caballeria", [
        ("parking", "yes", r"\bestacionamiento propio\b"),
        ("dessert", "yes", r"\b1 postre a elección\b"),
    ]),
    "https://www.estanciaelombu.com/es/dias-de-campo/": ("ombu", [
        ("kidsPlay", "yes", r"\bjugar en la plaza\b"),
    ]),
    "https://experienciakeen.com.ar/": ("experienciakeen", [
        ("menu", "yes", r"\bplatos principales a repetición libre\b"),
        ("drink", "no", r"\bservicio de bebidas se adicionará por separado\b"),
        ("dessert", "yes", r"\bpostre 1 por persona\b"),
    ]),
    "https://lasfloresvillaruiz.nicepage.io/": ("flores", [
        ("menu", "yes", r"\bsistema de parrilla libre\b"),
        ("drink", "no", r"\bbebida no incluida\b"),
        ("kidsPlay", "yes", r"\bjuegos para los mas chicos\b"),
    ]),
    "https://lafernanda.com.ar/": ("fernanda", [
        ("drink", "no", r"\bcostos.{0,100}no incluye bebidas\b"),
        ("card", "no", r"\bno aceptamos tarjetas\b"),
    ]),
    "https://www.lodemartin.com.ar/": ("martin", [
        ("menu", "yes", r"\btodo lo que desees comer, las veces que quieras\b"),
    ]),
    "https://estancialaalameda.com/": ("alameda", [
        ("parking", "yes", r"\bamplio estacionamiento disponible\b"),
    ]),
}
URLS = list(dict.fromkeys(URLS + list(RULES)))
PATH = Path("restaurant-source-checks.json")

# One read-only OpenStreetMap query per weekly run. Only explicit tags, no
# scraping of the linked websites; links are provided for people to check.
OVERPASS = "https://overpass-api.de/api/interpreter"
OSM_QUERY = """[out:json][timeout:55];
area["ISO3166-2"="AR-B"]["boundary"="administrative"]->.ba;
(
 nwr["amenity"="restaurant"]["name"]["website"](area.ba);
 nwr["amenity"="restaurant"]["name"]["contact:website"](area.ba);
 nwr["amenity"="restaurant"]["name"]["website:menu"](area.ba);
 nwr["amenity"="restaurant"]["name"]["payment:credit_cards"](area.ba);
 nwr["amenity"="restaurant"]["name"]["payment:debit_cards"](area.ba);
);
out tags;"""

def clean_link(value):
    # No fetching of community-supplied URLs. Display only valid http(s) links.
    if not isinstance(value, str) or len(value) > 1200 or any(c.isspace() for c in value):
        return ""
    try:
        parsed = urllib.parse.urlsplit(value)
        if parsed.scheme in ("http", "https") and parsed.hostname and not parsed.username and not parsed.password:
            return value
    except ValueError:
        pass
    return ""

def parse_osm(payload, date):
    if payload.get("remark") or not isinstance(payload.get("elements"), list):
        raise ValueError("incomplete Overpass result")
    result = {}
    for row in payload["elements"]:
        tag = row.get("tags") or {}
        ident = row.get("id")
        kind = row.get("type")
        if kind not in ("node", "way") or not isinstance(ident, int) or not tag.get("name"):
            continue
        website = clean_link(tag.get("website")) or clean_link(tag.get("contact:website"))
        menu = clean_link(tag.get("website:menu"))
        credit, debit = tag.get("payment:credit_cards"), tag.get("payment:debit_cards")
        card = "yes" if "yes" in (credit, debit) else "no" if credit == debit == "no" else None
        if not website and not menu and card is None:
            continue
        result[kind[0]+str(ident)] = {
            "name": str(tag["name"])[:160],
            "website": website, "menu": menu, "card": card,
            "checkedAt": date,
        }
    return result

def refresh_osm(previous):
    try:
        req = urllib.request.Request(OVERPASS, data=urllib.parse.urlencode({"data": OSM_QUERY}).encode(),
                                     headers={"User-Agent": AGENT})
        with urllib.request.urlopen(req, timeout=85) as response:
            data = response.read(8_000_001)
        if len(data)>8_000_000:
            raise ValueError("OSM response too large")
        result = parse_osm(json.loads(data), datetime.date.today().isoformat())
        if not result:
            raise ValueError("No eligible OSM records")
        print("OSM metadata:", len(result))
        return result
    except Exception as ex:
        print("OSM metadata retained:", type(ex).__name__, str(ex)[:150])
        return previous

def signals_for(url, body):
    if url not in RULES:
        return []
    place, rules = RULES[url]
    return [
        {"id": place, "field": field, "value": value}
        for field, value, pattern in rules
        if re.search(pattern, body, re.IGNORECASE)
    ]


class VisibleText(HTMLParser):
    def __init__(self):
        super().__init__()
        self.skip = 0
        self.parts = []
    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style", "noscript", "svg"):
            self.skip += 1
    def handle_endtag(self, tag):
        if tag in ("script", "style", "noscript", "svg"):
            self.skip = max(0, self.skip - 1)
    def handle_data(self, data):
        if not self.skip:
            self.parts.append(data)

def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": AGENT})
    with urllib.request.urlopen(req, timeout=20) as res:
        if res.status != 200:
            raise ValueError("HTTP " + str(res.status))
        data = res.read(2_000_001)
        if len(data) > 2_000_000:
            raise ValueError("page exceeds size limit")
        return data.decode(res.headers.get_content_charset() or "utf-8", errors="replace")

def allowed(url):
    parsed = urllib.parse.urlsplit(url)
    robots_url = f"{parsed.scheme}://{parsed.netloc}/robots.txt"
    try:
        robots = get(robots_url)
    except urllib.error.HTTPError as ex:
        return ex.code == 404
    rp = urllib.robotparser.RobotFileParser()
    rp.parse(robots.splitlines())
    return rp.can_fetch(AGENT, url)

def check(url, old):
    now = datetime.date.today().isoformat()
    item = dict(old, checkedAt=now, signals=[])
    try:
        if not allowed(url):
            return dict(item, status="skipped")
        parser = VisibleText()
        parser.feed(get(url))
        body = re.sub(r"\s+", " ", " ".join(parser.parts)).strip()
        if len(body) < 100:
            raise ValueError("insufficient visible text")
        digest = hashlib.sha256(body.encode()).hexdigest()
        baseline = old.get("baseline") or digest
        return dict(item, baseline=baseline, lastHash=digest,
                    status="changed" if digest != baseline else "unchanged",
                    lastSuccess=now, signals=signals_for(url, body))
    except Exception as ex:
        print(url, type(ex).__name__, str(ex)[:150])
        return dict(item, status="unavailable")

if __name__ == "__main__":
    previous = json.loads(PATH.read_text()) if PATH.exists() else {"sources": {}}
    result = {url: check(url, previous.get("sources", {}).get(url, {})) for url in URLS}
    osm = refresh_osm(previous.get("osmPlaces", {}))
    PATH.write_text(json.dumps({"version": 1, "sources": result, "osmPlaces": osm}, indent=2) + "\n")
    for url, state in result.items():
        print(state["status"], url)
