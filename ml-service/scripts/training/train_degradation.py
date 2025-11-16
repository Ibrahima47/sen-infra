#!/usr/bin/env python3
"""
Script d'entraînement du modèle de prédiction de dégradation.

Ce script:
1. Extrait les données depuis PostgreSQL
2. Effectue le feature engineering
3. Entraîne un modèle XGBoost
4. Évalue les performances
5. Sauvegarde le modèle et les métadonnées
"""

import sys
from pathlib import Path
import numpy as np
import pandas as pd
from datetime import datetime
import joblib
import json
import warnings
warnings.filterwarnings('ignore')

# ML
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score
import xgboost as xgb
from category_encoders import TargetEncoder

# Database
from sqlalchemy import create_engine

# Ajouter chemin config
sys.path.append(str(Path(__file__).parent.parent.parent))
from config.config import settings, MODEL_DIR, BusinessConstants

# MLflow optionnel
try:
    import mlflow
    import mlflow.xgboost
    MLFLOW_AVAILABLE = True
except ImportError:
    MLFLOW_AVAILABLE = False


def load_data():
    """Charge les données depuis PostgreSQL."""
    engine = create_engine(settings.DATABASE_URL)

    query_infra = "SELECT * FROM infrastructures"
    df_infra = pd.read_sql(query_infra, engine)

    print(f"✅ Chargé {len(df_infra)} infrastructures")
    return df_infra


def create_features(df):
    """Créer les features pour le modèle de dégradation."""
    df = df.copy()

    # Features temporelles
    df['last_inspection'] = pd.to_datetime(df['last_inspection'])
    df['days_since_inspection'] = (datetime.now() - df['last_inspection']).dt.days
    df['months_since_inspection'] = df['days_since_inspection'] / 30

    # Features dérivées du risque
    df['risque_squared'] = df['risque'] ** 2
    df['risque_log'] = np.log1p(df['risque'])

    # Features géographiques
    df['lat_abs'] = df['latitude'].abs()
    df['lon_abs'] = df['longitude'].abs()

    # Features combinées
    df['risque_per_km'] = df['risque'] / (df['longueur'] + 1)
    df['cout_per_km'] = df['cout_maintenance'] / (df['longueur'] + 1)

    # Densité régionale
    region_counts = df.groupby('region').size()
    df['region_density'] = df['region'].map(region_counts)

    # Risque moyen régional
    region_risk = df.groupby('region')['risque'].mean()
    df['region_avg_risk'] = df['region'].map(region_risk)

    # Simulation lag features (en production: vraies valeurs historiques)
    np.random.seed(42)
    df['risque_lag_1'] = (df['risque'] - np.random.uniform(2, 5, len(df))).clip(0, 100)
    df['risque_lag_3'] = (df['risque'] - np.random.uniform(5, 10, len(df))).clip(0, 100)

    # Vélocité
    df['velocity_1m'] = df['risque'] - df['risque_lag_1']
    df['velocity_3m'] = (df['risque'] - df['risque_lag_3']) / 3

    # Target (6 mois - simulé)
    df['target_6m'] = (df['risque'] + np.random.uniform(5, 12, len(df))).clip(0, 100)

    print(f"✅ Créé {len(df.columns)} features")
    return df


def train_degradation_model(use_mlflow=False):
    """
    Entraîne le modèle de prédiction de dégradation.

    Returns:
        dict: Métriques de performance
    """
    print("🚀 Début entraînement modèle de dégradation...")

    # 1. Charger les données
    df = load_data()

    # 2. Feature engineering
    df = create_features(df)

    # 3. Sélection des features
    feature_cols = [
        'risque', 'risque_squared', 'risque_log',
        'risque_lag_1', 'risque_lag_3',
        'velocity_1m', 'velocity_3m',
        'longueur', 'cout_maintenance',
        'risque_per_km', 'cout_per_km',
        'days_since_inspection', 'months_since_inspection',
        'latitude', 'longitude', 'lat_abs', 'lon_abs',
        'region_density', 'region_avg_risk',
        'type', 'region', 'etat', 'priorite'
    ]

    X = df[feature_cols].copy()
    y = df['target_6m'].copy()

    # 4. Identifier colonnes catégorielles et numériques
    cat_cols = ['type', 'region', 'etat', 'priorite']
    num_cols = [col for col in feature_cols if col not in cat_cols]

    # 5. Train/Test split stratifié
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=settings.RANDOM_STATE, stratify=X['region']
    )

    print(f"📊 Train: {len(X_train)} | Test: {len(X_test)}")

    # 6. Preprocessing
    encoder = TargetEncoder(cols=cat_cols)
    X_train_enc = encoder.fit_transform(X_train, y_train)
    X_test_enc = encoder.transform(X_test)

    scaler = StandardScaler()
    X_train_enc[num_cols] = scaler.fit_transform(X_train_enc[num_cols])
    X_test_enc[num_cols] = scaler.transform(X_test_enc[num_cols])

    # 7. Baseline
    baseline_pred = (X_test['risque'] + (X_test['velocity_1m'] * 6)).clip(0, 100)
    baseline_rmse = np.sqrt(mean_squared_error(y_test, baseline_pred))

    # 8. Entraînement XGBoost
    params = {
        'objective': 'reg:squarederror',
        'max_depth': 5,
        'learning_rate': 0.05,
        'n_estimators': 300,
        'subsample': 0.8,
        'colsample_bytree': 0.8,
        'min_child_weight': 3,
        'gamma': 0.1,
        'random_state': settings.RANDOM_STATE,
        'n_jobs': -1
    }

    model = xgb.XGBRegressor(**params)

    # MLflow tracking
    if use_mlflow and MLFLOW_AVAILABLE:
        mlflow.set_experiment("seninfra-degradation")
        with mlflow.start_run(run_name=f"degradation-{datetime.now().strftime('%Y%m%d-%H%M%S')}"):
            mlflow.log_params(params)

            model.fit(
                X_train_enc, y_train,
                eval_set=[(X_test_enc, y_test)],
                early_stopping_rounds=50,
                verbose=False
            )

            y_pred = model.predict(X_test_enc).clip(0, 100)

            # Métriques
            rmse = np.sqrt(mean_squared_error(y_test, y_pred))
            mae = mean_absolute_error(y_test, y_pred)
            r2 = r2_score(y_test, y_pred)
            improvement = (baseline_rmse - rmse) / baseline_rmse * 100

            mlflow.log_metric("rmse", rmse)
            mlflow.log_metric("mae", mae)
            mlflow.log_metric("r2", r2)
            mlflow.log_metric("improvement_vs_baseline", improvement)
            mlflow.xgboost.log_model(model, "model")
    else:
        model.fit(
            X_train_enc, y_train,
            eval_set=[(X_test_enc, y_test)],
            early_stopping_rounds=50,
            verbose=False
        )

        y_pred = model.predict(X_test_enc).clip(0, 100)

        rmse = np.sqrt(mean_squared_error(y_test, y_pred))
        mae = mean_absolute_error(y_test, y_pred)
        r2 = r2_score(y_test, y_pred)
        improvement = (baseline_rmse - rmse) / baseline_rmse * 100

    # 9. Cross-validation
    cv_scores = cross_val_score(
        model, X_train_enc, y_train,
        cv=5, scoring='neg_root_mean_squared_error', n_jobs=-1
    )
    cv_rmse = -cv_scores.mean()

    # 10. Sauvegarde
    MODEL_DIR.mkdir(parents=True, exist_ok=True)

    model_path = MODEL_DIR / 'degradation_model.joblib'
    encoder_path = MODEL_DIR / 'degradation_encoder.joblib'
    scaler_path = MODEL_DIR / 'degradation_scaler.joblib'
    metadata_path = MODEL_DIR / 'degradation_metadata.json'

    joblib.dump(model, model_path)
    joblib.dump(encoder, encoder_path)
    joblib.dump(scaler, scaler_path)

    metadata = {
        'model_type': 'XGBoost Regressor',
        'target_horizon': '6 months',
        'train_date': datetime.now().isoformat(),
        'train_size': len(X_train),
        'test_size': len(X_test),
        'features': list(X_train_enc.columns),
        'categorical_features': cat_cols,
        'numerical_features': num_cols,
        'metrics': {
            'rmse': float(rmse),
            'mae': float(mae),
            'r2': float(r2),
            'cv_rmse_mean': float(cv_rmse),
            'cv_rmse_std': float(cv_scores.std()),
            'baseline_rmse': float(baseline_rmse),
            'improvement_pct': float(improvement)
        },
        'hyperparameters': params
    }

    with open(metadata_path, 'w') as f:
        json.dump(metadata, f, indent=2)

    print("\n" + "=" * 60)
    print("📊 RÉSULTATS")
    print("=" * 60)
    print(f"RMSE     : {rmse:.2f}")
    print(f"MAE      : {mae:.2f}")
    print(f"R²       : {r2:.3f}")
    print(f"CV RMSE  : {cv_rmse:.2f} (±{cv_scores.std():.2f})")
    print(f"Baseline : {baseline_rmse:.2f}")
    print(f"Amélioration : +{improvement:.1f}%")
    print("=" * 60)

    print(f"\n✅ Modèle sauvegardé dans {model_path}")

    return metadata['metrics']


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser()
    parser.add_argument('--use-mlflow', action='store_true', help='Utiliser MLflow')
    args = parser.parse_args()

    train_degradation_model(use_mlflow=args.use_mlflow)
