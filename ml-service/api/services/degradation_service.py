"""
Service de prédiction de dégradation.
"""

import numpy as np
import pandas as pd
from datetime import datetime
from typing import Dict, Any
from sqlalchemy import create_engine

from config.config import settings
from api.schemas import DegradationPredictionResponse, DegradationPoint


def predict_degradation(infra_id: int, horizon: int, model_data: Dict[str, Any]) -> DegradationPredictionResponse:
    """
    Prédit la dégradation d'une infrastructure.

    Args:
        infra_id: ID de l'infrastructure
        horizon: Horizon en mois (1-24)
        model_data: Dict contenant model, encoder, scaler

    Returns:
        DegradationPredictionResponse
    """
    # Charger les données de l'infrastructure depuis la DB
    engine = create_engine(settings.DATABASE_URL)
    query = f"SELECT * FROM infrastructures WHERE id = {infra_id}"
    df = pd.read_sql(query, engine)

    if len(df) == 0:
        raise ValueError(f"Infrastructure {infra_id} non trouvée")

    infra = df.iloc[0]

    # Feature engineering (même logique que l'entraînement)
    features = create_features_for_prediction(infra)

    # Encoder et scaler
    model = model_data['model']
    encoder = model_data.get('encoder')
    scaler = model_data.get('scaler')

    if encoder:
        features_enc = encoder.transform(features)
    else:
        features_enc = features

    if scaler:
        num_cols = features.select_dtypes(include=[np.number]).columns
        features_enc[num_cols] = scaler.transform(features_enc[num_cols])

    # Prédiction récursive pour différents horizons
    predictions = []
    risque_actuel = float(infra['risque'])

    # Prédire pour 1, 3, 6, 12, 24 mois (ou jusqu'à horizon demandé)
    horizons = [1, 3, 6, 12, 24]
    horizons = [h for h in horizons if h <= horizon]
    if horizon not in horizons:
        horizons.append(horizon)
    horizons = sorted(horizons)

    for h in horizons:
        # Prédire
        pred = model.predict(features_enc)[0]
        pred = float(np.clip(pred, 0, 100))

        # Confiance (décroît avec l'horizon)
        confiance = max(0.95 - (h / 24) * 0.25, 0.70)

        predictions.append(
            DegradationPoint(
                mois=h,
                risque=round(pred, 2),
                confiance=round(confiance, 3)
            )
        )

    # Recommandations basées sur la prédiction
    recommandations = generate_recommendations(risque_actuel, predictions[-1].risque, infra)

    return DegradationPredictionResponse(
        infra_id=infra_id,
        infra_name=infra['name'],
        risque_actuel=round(risque_actuel, 2),
        horizon_mois=horizon,
        predictions=predictions,
        recommandations=recommandations
    )


def create_features_for_prediction(infra: pd.Series) -> pd.DataFrame:
    """Crée les features pour une prédiction."""
    # Reprendre la même logique que dans train_degradation.py
    data = {
        'risque': infra['risque'],
        'risque_squared': infra['risque'] ** 2,
        'risque_log': np.log1p(infra['risque']),
        'longueur': infra['longueur'],
        'cout_maintenance': infra['cout_maintenance'],
        'risque_per_km': infra['risque'] / (infra['longueur'] + 1),
        'cout_per_km': infra['cout_maintenance'] / (infra['longueur'] + 1),
        'latitude': infra['latitude'],
        'longitude': infra['longitude'],
        'lat_abs': abs(infra['latitude']),
        'lon_abs': abs(infra['longitude']),
        'type': infra['type'],
        'region': infra['region'],
        'etat': infra['etat'],
        'priorite': infra['priorite']
    }

    # Features temporelles
    last_inspection = pd.to_datetime(infra['last_inspection'])
    days_since = (datetime.now() - last_inspection).days
    data['days_since_inspection'] = days_since
    data['months_since_inspection'] = days_since / 30

    # Simulation lag features (en production: vraies valeurs historiques)
    data['risque_lag_1'] = max(0, infra['risque'] - np.random.uniform(2, 4))
    data['risque_lag_3'] = max(0, infra['risque'] - np.random.uniform(5, 8))
    data['velocity_1m'] = infra['risque'] - data['risque_lag_1']
    data['velocity_3m'] = (infra['risque'] - data['risque_lag_3']) / 3

    # Features régionales (à calculer depuis la DB en production)
    data['region_density'] = 50  # Placeholder
    data['region_avg_risk'] = infra['risque']  # Placeholder

    return pd.DataFrame([data])


def generate_recommendations(risque_actuel: float, risque_futur: float, infra: pd.Series) -> list:
    """Génère des recommandations basées sur la prédiction."""
    recommendations = []

    # Évolution du risque
    delta_risque = risque_futur - risque_actuel

    if delta_risque > 20:
        recommendations.append("⚠️ Dégradation rapide prédite - Inspection urgente recommandée")
    elif delta_risque > 10:
        recommendations.append("⚡ Dégradation modérée attendue - Planifier une intervention")

    # Niveau de risque absolu
    if risque_futur > 70:
        recommendations.append("🔴 Risque critique prévu - Prioriser cette infrastructure")
    elif risque_futur > 40:
        recommendations.append("🟡 Risque moyen prévu - Surveillance renforcée conseillée")

    # Type d'infrastructure
    if infra['type'] in ['Pont', 'Barrage']:
        recommendations.append("🏗️ Infrastructure critique - Inspection structurelle recommandée")

    # Région
    if infra['region'] in ['Dakar', 'Thiès']:
        recommendations.append("🌆 Zone urbaine dense - Impact élevé en cas de défaillance")

    if not recommendations:
        recommendations.append("✅ Évolution maîtrisée - Maintenir la surveillance régulière")

    return recommendations
