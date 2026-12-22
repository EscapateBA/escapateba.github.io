#!/usr/bin/env python3
"""Refresh Buenos Aires fuel price references. Keep prior values on a source failure."""
import datetime
import json
import pathlib
import unicodedata
import urllib.parse
import urllib.request

FILE = pathlib.Path("fuel.json")
API = "https://api.argly.com.ar/v1/combustibles/promedio"
PRODUCTS = {"super": "Nafta Súper", "premium": "Nafta Premium"}
def norm(value):
    return "".join(c for c in unicodedata.normalize("NFD", str(value).lower()) if not unicodedata.combining(c)).strip()

current = json.loads(FILE.read_text(encoding="utf-8"))
assert current["version"] == 1 and current["province"] == "Buenos Aires"
count = 0
for key, product in PRODUCTS.items():
    try:
        url = API + "?" + urllib.parse.urlencode({"provincia": "Buenos Aires", "combustible": product})
        request = urllib.request.Request(url, headers={"User-Agent": "EscapateBA/1.0 (public fuel price references)", "Accept": "application/json"})
        with urllib.request.urlopen(request, timeout=20) as response:
            data = json.loads(response.read(200000))["data"]
        if norm(data["provincia"]) != "buenos aires" or norm(data["combustible"]) != norm(product):
            raise ValueError("Unexpected province or product")
        price = float(data["precio_promedio"])
        if not 0 < price < 100000:
            raise ValueError("Invalid price")
        current["prices"][key] = {"price": round(price, 2), "checkedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds")}
        print(f"{product}: {price:.2f} ARS/l")
        count += 1
    except Exception as error:
        print(f"{product}: update unavailable: {error}; keeping previous value")
if not count:
    raise SystemExit("Neither price source responded. Previous file remains unchanged.")
FILE.write_text(json.dumps(current, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")
