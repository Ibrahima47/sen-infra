#!/usr/bin/env python3
"""
Script d'entraînement de tous les modèles ML SENInfra.

Usage:
    python train_all.py
    python train_all.py --models degradation budget
"""

import sys
import argparse
from pathlib import Path
import logging
from datetime import datetime

# Ajouter le répertoire parent au path
sys.path.append(str(Path(__file__).parent.parent.parent))

# Imports des scripts d'entraînement
from scripts.training.train_degradation import train_degradation_model
from scripts.training.train_budget import train_budget_model
from scripts.training.train_impact import train_impact_model
from scripts.training.train_maintenance import train_maintenance_model

# Configuration logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


def main():
    parser = argparse.ArgumentParser(description='Entraîner tous les modèles ML')
    parser.add_argument(
        '--models',
        nargs='+',
        choices=['degradation', 'budget', 'impact', 'maintenance', 'all'],
        default=['all'],
        help='Modèles à entraîner'
    )
    parser.add_argument(
        '--use-mlflow',
        action='store_true',
        help='Activer le tracking MLflow'
    )

    args = parser.parse_args()

    # Déterminer quels modèles entraîner
    models_to_train = []
    if 'all' in args.models:
        models_to_train = ['degradation', 'budget', 'impact', 'maintenance']
    else:
        models_to_train = args.models

    logger.info(f"🚀 Début entraînement des modèles : {models_to_train}")
    start_time = datetime.now()

    results = {}

    # 1. Modèle de dégradation
    if 'degradation' in models_to_train:
        logger.info("=" * 60)
        logger.info("📊 Entraînement modèle DÉGRADATION")
        logger.info("=" * 60)
        try:
            metrics = train_degradation_model(use_mlflow=args.use_mlflow)
            results['degradation'] = {'status': 'success', 'metrics': metrics}
            logger.info(f"✅ Dégradation : RMSE={metrics['rmse']:.2f}, R²={metrics['r2']:.3f}")
        except Exception as e:
            logger.error(f"❌ Erreur dégradation : {e}")
            results['degradation'] = {'status': 'error', 'error': str(e)}

    # 2. Modèle de budget
    if 'budget' in models_to_train:
        logger.info("=" * 60)
        logger.info("💰 Entraînement modèle BUDGET")
        logger.info("=" * 60)
        try:
            metrics = train_budget_model(use_mlflow=args.use_mlflow)
            results['budget'] = {'status': 'success', 'metrics': metrics}
            logger.info(f"✅ Budget : MAPE={metrics['mape']:.2f}%, R²={metrics['r2']:.3f}")
        except Exception as e:
            logger.error(f"❌ Erreur budget : {e}")
            results['budget'] = {'status': 'error', 'error': str(e)}

    # 3. Modèle d'impact
    if 'impact' in models_to_train:
        logger.info("=" * 60)
        logger.info("🎯 Entraînement modèle IMPACT TERRITORIAL")
        logger.info("=" * 60)
        try:
            metrics = train_impact_model(use_mlflow=args.use_mlflow)
            results['impact'] = {'status': 'success', 'metrics': metrics}
            logger.info(f"✅ Impact : RMSE={metrics['rmse_mean']:.2f}, R²={metrics['r2']:.3f}")
        except Exception as e:
            logger.error(f"❌ Erreur impact : {e}")
            results['impact'] = {'status': 'error', 'error': str(e)}

    # 4. Modèle de maintenance
    if 'maintenance' in models_to_train:
        logger.info("=" * 60)
        logger.info("🔧 Entraînement modèle MAINTENANCE PRÉVENTIVE")
        logger.info("=" * 60)
        try:
            metrics = train_maintenance_model(use_mlflow=args.use_mlflow)
            results['maintenance'] = {'status': 'success', 'metrics': metrics}
            logger.info(f"✅ Maintenance : F1={metrics['f1_macro']:.3f}, Recall Haute={metrics['recall_high']:.3f}")
        except Exception as e:
            logger.error(f"❌ Erreur maintenance : {e}")
            results['maintenance'] = {'status': 'error', 'error': str(e)}

    # Résumé
    end_time = datetime.now()
    duration = (end_time - start_time).total_seconds()

    logger.info("=" * 60)
    logger.info("📋 RÉSUMÉ DE L'ENTRAÎNEMENT")
    logger.info("=" * 60)

    success_count = sum(1 for r in results.values() if r['status'] == 'success')
    error_count = len(results) - success_count

    for model_name, result in results.items():
        if result['status'] == 'success':
            logger.info(f"✅ {model_name.upper()} : Succès")
        else:
            logger.error(f"❌ {model_name.upper()} : Échec - {result['error']}")

    logger.info(f"\n⏱️  Durée totale : {duration:.1f}s")
    logger.info(f"✅ Succès : {success_count}/{len(results)}")
    logger.info(f"❌ Échecs : {error_count}/{len(results)}")

    if error_count > 0:
        sys.exit(1)
    else:
        logger.info("\n🎉 Tous les modèles entraînés avec succès !")


if __name__ == "__main__":
    main()
