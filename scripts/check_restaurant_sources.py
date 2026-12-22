#!/usr/bin/env python3
"""Check public restaurant pages for text changes, never infer menu features."""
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
PATH = Path("restaurant-source-checks.json")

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
    item = dict(old, checkedAt=now)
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
                    lastSuccess=now)
    except Exception as ex:
        print(url, type(ex).__name__, str(ex)[:150])
        return dict(item, status="unavailable")

if __name__ == "__main__":
    previous = json.loads(PATH.read_text()) if PATH.exists() else {"sources": {}}
    result = {url: check(url, previous.get("sources", {}).get(url, {})) for url in URLS}
    PATH.write_text(json.dumps({"version": 1, "sources": result}, indent=2) + "\n")
    for url, state in result.items():
        print(state["status"], url)
