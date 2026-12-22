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
    PATH.write_text(json.dumps({"version": 1, "sources": result}, indent=2) + "\n")
    for url, state in result.items():
        print(state["status"], url)
