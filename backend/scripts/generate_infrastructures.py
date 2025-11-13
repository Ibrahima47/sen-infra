"""Génère les données infrastructures à partir de pont_senegal.json."""

from __future__ import annotations

import json
import random
from datetime import date, timedelta
from pathlib import Path
import sys
from typing import Dict, List

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.append(str(BACKEND_DIR))

from config import settings

BASE_DIR = Path(__file__).resolve().parents[2]
OUTPUT_DIR = Path(__file__).resolve().parents[1] / "data"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

PONT_FILE = BASE_DIR / "pont_senegal.json"
IMAGES_DIR = BASE_DIR / "uploads" / "infras"
OUTPUT_FILE = OUTPUT_DIR / "infrastructures_seed.json"

REGION_BOUNDS: Dict[str, Dict[str, List[float]]] = {
    "Dakar": {"lat": [14.55, 15.1], "lon": [-17.65, -17.05]},
    "Thiès": {"lat": [14.3, 15.5], "lon": [-17.4, -16.1]},
    "Diourbel": {"lat": [14.2, 15.2], "lon": [-16.4, -15.3]},
    "Saint-Louis": {"lat": [15.8, 16.9], "lon": [-16.8, -14.7]},
    "Louga": {"lat": [15.1, 16.6], "lon": [-16.4, -14.9]},
    "Matam": {"lat": [15.3, 16.9], "lon": [-14.4, -11.9]},
    "Fatick": {"lat": [13.3, 15.0], "lon": [-17.3, -15.8]},
    "Kaolack": {"lat": [13.4, 14.6], "lon": [-16.7, -15.2]},
    "Kaffrine": {"lat": [13.2, 14.8], "lon": [-15.6, -14.0]},
    "Ziguinchor": {"lat": [12.2, 13.6], "lon": [-16.8, -15.0]},
    "Sédhiou": {"lat": [12.4, 13.5], "lon": [-15.4, -14.1]},
    "Kolda": {"lat": [12.5, 13.8], "lon": [-15.3, -13.9]},
    "Tambacounda": {"lat": [12.5, 14.4], "lon": [-14.6, -11.9]},
    "Kédougou": {"lat": [11.8, 13.3], "lon": [-13.3, -11.2]},
}

TYPE_MAPPING = {
    "autoroute": "Autoroute",
    "route principale": "Route principale",
    "route nationale": "Route nationale",
    "route regionale": "Route régionale",
    "route régulière": "Route",
    "bretelle d'autoroute": "Bretelle",
}


def infer_region(lat: float, lon: float) -> str:
    for region, bounds in REGION_BOUNDS.items():
        if bounds["lat"][0] <= lat <= bounds["lat"][1] and bounds["lon"][0] <= lon <= bounds["lon"][1]:
            return region
    return "Autre"


def pick_images(pool: List[str]) -> List[str]:
    if not pool:
        return []
    return random.sample(pool, k=min(3, len(pool)))


def main():
    random.seed(42)
    ponts = json.loads(PONT_FILE.read_text())
    base_url = settings.PUBLIC_BASE_URL.rstrip('/')
    image_pool = [f"{base_url}/uploads/infras/{p.name}" for p in IMAGES_DIR.glob('*') if p.is_file()]

    dataset = []
    for idx, pont in enumerate(ponts):
        lat = pont.get("lat")
        lon = pont.get("lon")
        if lat is None or lon is None:
            continue

        region = infer_region(lat, lon)
        typ = TYPE_MAPPING.get((pont.get("highway") or '').lower(), "Infrastructure")
        seed_value = abs(hash(pont.get("id", idx)))
        random.seed(seed_value)
        risque = round(random.uniform(10, 95), 1)
        if risque >= 70:
            etat = "Critique"
            priorite = "Haute"
        elif risque >= 40:
            etat = "Moyen"
            priorite = "Moyenne"
        else:
            etat = "Bon"
            priorite = "Basse"

        longueur = round(random.uniform(0.5, 200), 1)
        cout = round(longueur * (risque / 100) * 0.05, 3)
        inspection = date.today() - timedelta(days=random.randint(30, 720))

        dataset.append({
            "name": pont.get("name") or f"Infrastructure {idx+1}",
            "type": typ,
            "etat": etat,
            "risque": risque,
            "priorite": priorite,
            "longueur": longueur,
            "latitude": lat,
            "longitude": lon,
            "last_inspection": inspection.isoformat(),
            "region": region,
            "cout_maintenance": cout,
            "images": pick_images(image_pool),
        })

    OUTPUT_FILE.write_text(json.dumps(dataset, indent=2, ensure_ascii=False))
    print(f"Généré {len(dataset)} infrastructures dans {OUTPUT_FILE}")


if __name__ == "__main__":
    main()
