"""
Script d'initialisation/seeding de la base SENInfra.

- Crée les tables si nécessaire.
- Injecte un jeu de données de démonstration cohérent avec le frontend.
"""

from __future__ import annotations

from datetime import date, timedelta
import json
from pathlib import Path

from sqlalchemy.orm import Session

from config import settings, setup_logging, validate_config
from database import Base, SessionLocal, engine
from models import ImpactTerritorial, Infrastructure, Projet, TendanceDegradation
logger = setup_logging()

BASE_DIR = Path(__file__).resolve().parent
SEED_FILE = BASE_DIR / "data" / "infrastructures_seed.json"

_IMAGE_POOL: list[str] | None = None


def _resolve_uploads_dir() -> Path:
    uploads_path = Path(settings.UPLOAD_DIR)
    if uploads_path.is_absolute():
        if uploads_path.exists():
            return uploads_path
        sanitized = Path(str(uploads_path).lstrip("/"))
        return (BASE_DIR.parent / sanitized).resolve()
    return (BASE_DIR.parent / uploads_path).resolve()


def _load_image_pool() -> list[str]:
    global _IMAGE_POOL
    if _IMAGE_POOL is not None:
        return _IMAGE_POOL

    uploads_dir = _resolve_uploads_dir() / "infras"
    if not uploads_dir.exists():
        logger.warning("Répertoire d'images %s introuvable", uploads_dir)
        _IMAGE_POOL = []
        return _IMAGE_POOL

    files = [p.name for p in uploads_dir.iterdir() if p.is_file()]
    if not files:
        logger.warning("Aucune image trouvée dans %s", uploads_dir)
    _IMAGE_POOL = sorted(files)
    return _IMAGE_POOL


def build_image_urls(index: int) -> list[str]:
    base_url = settings.PUBLIC_BASE_URL.rstrip("/")
    image_files = _load_image_pool()
    if not base_url or not image_files:
        return []
    first = image_files[index % len(image_files)]
    second = image_files[(index + 3) % len(image_files)]
    return [f"{base_url}/uploads/infras/{first}", f"{base_url}/uploads/infras/{second}"]


def refresh_infrastructure_images(db: Session, reset_existing: bool = False) -> None:
    image_files = _load_image_pool()
    if not image_files:
        logger.warning(
            "Impossible d'affecter des images : aucun fichier trouvé dans uploads/infras."
        )
        return

    infrastructures = db.query(Infrastructure).order_by(Infrastructure.id).all()
    updated = 0
    for idx, infra in enumerate(infrastructures):
        if not reset_existing and infra.images:
            continue
        infra.images = build_image_urls(idx)
        updated += 1

    if updated:
        db.commit()
        logger.info(
            "Images %s à %s infrastructures.",
            "réaffectées" if reset_existing else "ajoutées",
            updated,
        )


def load_infrastructure_seed_data() -> list[dict]:
    if not SEED_FILE.exists():
        logger.warning("Fichier %s introuvable, utilisation du seed statique.", SEED_FILE)
        return []
    try:
        payload = json.loads(SEED_FILE.read_text(encoding="utf-8"))
        return payload if isinstance(payload, list) else []
    except json.JSONDecodeError as exc:
        logger.error("Impossible de lire %s: %s", SEED_FILE, exc)
        return []


def parse_iso_date(value: str | None) -> date | None:
    if not value:
        return None
    try:
        return date.fromisoformat(value)
    except ValueError:
        logger.warning("Date invalide '%s' dans le seed, champ ignoré.", value)
        return None

def seed_infrastructures(db: Session) -> None:
    if db.query(Infrastructure).count() > 0:
        logger.info("Infrastructures déjà présentes, mise à jour des images.")
        refresh_infrastructure_images(db, reset_existing=True)
        return

    infrastructures_data = load_infrastructure_seed_data()
    if not infrastructures_data:
        infrastructures_data = [
            {
                "name": "Route Nationale 1",
                "type": "Route",
                "etat": "Bon",
                "risque": 35.0,
                "priorite": "Moyenne",
                "longueur": 125.0,
                "latitude": 14.7167,
                "longitude": -17.4677,
                "last_inspection": (date.today() - timedelta(days=30)).isoformat(),
                "region": "Dakar",
                "cout_maintenance": 0.045,
            }
        ]

    for idx, payload in enumerate(infrastructures_data):
        payload = payload.copy()
        payload.setdefault("images", build_image_urls(idx))
        payload["last_inspection"] = parse_iso_date(payload.get("last_inspection"))
        db.add(Infrastructure(**payload))

    db.commit()
    logger.info("%s infrastructures ont été créées.", len(infrastructures_data))
    refresh_infrastructure_images(db)


def seed_projets(db: Session) -> None:
    if db.query(Projet).count() > 0:
        logger.info("Projets déjà présents, skip seeding.")
        return

    projets_data = [
        {
            "nom": "Réhabilitation RN2",
            "avancement": 67.0,
            "budget": 2.5,
            "depense": 1.9,
            "delai": 0,
            "statut": "En cours",
            "date_debut": date.today() - timedelta(days=180),
            "date_fin_prevue": date.today() + timedelta(days=120),
            "region": "Thiès",
            "description": "Remise à niveau de la RN2 pour améliorer la résilience climatique.",
        },
        {
            "nom": "Nouveau pont Saloum",
            "avancement": 34.0,
            "budget": 15.8,
            "depense": 6.2,
            "delai": 12,
            "statut": "En retard",
            "date_debut": date.today() - timedelta(days=240),
            "date_fin_prevue": date.today() + timedelta(days=365),
            "region": "Fatick",
            "description": "Ouvrage stratégique pour connecter Kaolack et Foundiougne.",
        },
        {
            "nom": "Élargissement VDN",
            "avancement": 89.0,
            "budget": 8.3,
            "depense": 7.1,
            "delai": -5,
            "statut": "En avance",
            "date_debut": date.today() - timedelta(days=300),
            "date_fin_prevue": date.today() + timedelta(days=30),
            "region": "Dakar",
            "description": "Ajout de voies et de pistes cyclables sur la VDN.",
        },
        {
            "nom": "Voie express AIBD",
            "avancement": 23.0,
            "budget": 45.2,
            "depense": 12.8,
            "delai": 3,
            "statut": "En cours",
            "date_debut": date.today() - timedelta(days=120),
            "date_fin_prevue": date.today() + timedelta(days=540),
            "region": "Thiès",
            "description": "Nouvelle voie express pour fluidifier l'accès à l'AIBD.",
        },
    ]

    for payload in projets_data:
        db.add(Projet(**payload))

    db.commit()
    logger.info("4 projets de démonstration ont été créés.")


def seed_impact_territorial(db: Session) -> None:
    if db.query(ImpactTerritorial).count() > 0:
        logger.info("Impact territorial déjà présent, skip seeding.")
        return

    impact_data = [
        {
            "region": "Dakar",
            "accessibilite": 85.0,
            "emploi": 72.0,
            "services": 90.0,
            "population": 3900000,
            "densite_infra": 3.2,
            "annee": date.today().year,
        },
        {
            "region": "Thiès",
            "accessibilite": 68.0,
            "emploi": 54.0,
            "services": 71.0,
            "population": 1950000,
            "densite_infra": 2.4,
            "annee": date.today().year,
        },
        {
            "region": "Diourbel",
            "accessibilite": 52.0,
            "emploi": 43.0,
            "services": 58.0,
            "population": 1750000,
            "densite_infra": 1.7,
            "annee": date.today().year,
        },
        {
            "region": "Fatick",
            "accessibilite": 45.0,
            "emploi": 38.0,
            "services": 49.0,
            "population": 820000,
            "densite_infra": 1.3,
            "annee": date.today().year,
        },
    ]

    for payload in impact_data:
        db.add(ImpactTerritorial(**payload))

    db.commit()
    logger.info("4 enregistrements d'impact territorial créés.")


def seed_tendance_degradation(db: Session) -> None:
    if db.query(TendanceDegradation).count() > 0:
        logger.info("Tendance de dégradation déjà présente, skip seeding.")
        return

    months = ["Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre"]
    base_year = date.today().year
    for idx, month in enumerate(months, start=1):
        db.add(
            TendanceDegradation(
                mois=month,
                annee=base_year,
                risque_moyen=35 + idx * 4,
                nombre_interventions=10 + idx,
                cout_total=1.5 + idx * 0.4,
            )
        )

    db.commit()
    logger.info("Série de tendance de dégradation créée.")


def seed_demo_data(create_schema: bool = True) -> None:
    """
    Expose l'initialisation pour le CLI et pour l'application (évite la duplication).
    """
    validate_config()
    if create_schema:
        Base.metadata.create_all(bind=engine)

    with SessionLocal() as db:
        seed_infrastructures(db)
        seed_projets(db)
        seed_impact_territorial(db)
        seed_tendance_degradation(db)

    logger.info(
        "Initialisation terminée. Vous pouvez lancer l'API (%s:%s).",
        settings.API_HOST,
        settings.API_PORT,
    )


def main() -> None:
    seed_demo_data(create_schema=True)


if __name__ == "__main__":
    main()
