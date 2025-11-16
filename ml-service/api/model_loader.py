"""
Chargement et gestion des modèles ML.
"""

import joblib
import json
from pathlib import Path
from typing import Dict, Any, Optional
import logging

from config.config import settings, MODEL_DIR, ModelNames

logger = logging.getLogger(__name__)


class ModelLoader:
    """Classe pour charger et gérer les modèles ML."""

    def __init__(self):
        """Initialise le loader."""
        self.models: Dict[str, Dict[str, Any]] = {}
        self.model_dir = MODEL_DIR

    def load_model(self, model_name: str) -> Optional[Dict[str, Any]]:
        """
        Charge un modèle spécifique.

        Args:
            model_name: Nom du modèle (degradation, budget, impact, maintenance)

        Returns:
            Dict contenant le modèle et ses métadonnées, ou None si échec
        """
        try:
            # Mapping des noms aux fichiers
            model_files = {
                'degradation': {
                    'model': 'degradation_model.joblib',
                    'encoder': 'degradation_encoder.joblib',
                    'scaler': 'degradation_scaler.joblib',
                    'metadata': 'degradation_metadata.json'
                },
                'budget': {
                    'model': 'budget_model.joblib',
                    'encoder': 'budget_encoder.joblib',
                    'scaler': 'budget_scaler.joblib',
                    'metadata': 'budget_metadata.json'
                },
                'impact': {
                    'model': 'impact_model.joblib',
                    'encoder': 'impact_encoder.joblib',
                    'scaler': 'impact_scaler.joblib',
                    'metadata': 'impact_metadata.json'
                },
                'maintenance': {
                    'model_clf': 'maintenance_priority_model.joblib',
                    'model_reg': 'maintenance_cost_model.joblib',
                    'encoder': 'maintenance_encoder.joblib',
                    'scaler': 'maintenance_scaler.joblib',
                    'metadata': 'maintenance_metadata.json'
                }
            }

            if model_name not in model_files:
                logger.error(f"Modèle inconnu: {model_name}")
                return None

            files = model_files[model_name]
            model_data = {}

            # Charger le modèle principal
            if 'model' in files:
                model_path = self.model_dir / files['model']
                if model_path.exists():
                    model_data['model'] = joblib.load(model_path)
                    logger.info(f"✅ Modèle {model_name} chargé depuis {model_path}")
                else:
                    logger.warning(f"⚠️  Modèle {model_name} non trouvé à {model_path}")
                    return None

            # Charger les modèles additionnels (maintenance a 2 modèles)
            if 'model_clf' in files:
                clf_path = self.model_dir / files['model_clf']
                reg_path = self.model_dir / files['model_reg']
                if clf_path.exists() and reg_path.exists():
                    model_data['model_clf'] = joblib.load(clf_path)
                    model_data['model_reg'] = joblib.load(reg_path)
                    logger.info(f"✅ Modèles hybrides {model_name} chargés")
                else:
                    logger.warning(f"⚠️  Modèles hybrides {model_name} non trouvés")
                    return None

            # Charger l'encoder
            if 'encoder' in files:
                encoder_path = self.model_dir / files['encoder']
                if encoder_path.exists():
                    model_data['encoder'] = joblib.load(encoder_path)

            # Charger le scaler
            if 'scaler' in files:
                scaler_path = self.model_dir / files['scaler']
                if scaler_path.exists():
                    model_data['scaler'] = joblib.load(scaler_path)

            # Charger les métadonnées
            if 'metadata' in files:
                metadata_path = self.model_dir / files['metadata']
                if metadata_path.exists():
                    with open(metadata_path, 'r') as f:
                        model_data['metadata'] = json.load(f)

            return model_data

        except Exception as e:
            logger.error(f"❌ Erreur lors du chargement du modèle {model_name}: {e}")
            return None

    def load_all_models(self):
        """Charge tous les modèles disponibles."""
        model_names = ['degradation', 'budget', 'impact', 'maintenance']

        for model_name in model_names:
            model_data = self.load_model(model_name)
            if model_data:
                self.models[model_name] = model_data
                logger.info(f"✅ {model_name} chargé avec succès")
            else:
                logger.warning(f"⚠️  {model_name} non disponible (modèle non entraîné)")

        logger.info(f"📊 Total modèles chargés: {len(self.models)}/{len(model_names)}")

    def get_models_status(self) -> Dict[str, bool]:
        """Retourne le statut de chaque modèle."""
        return {
            'degradation': 'degradation' in self.models,
            'budget': 'budget' in self.models,
            'impact': 'impact' in self.models,
            'maintenance': 'maintenance' in self.models
        }

    def get_models_info(self) -> Dict[str, Any]:
        """Retourne les informations détaillées sur les modèles."""
        info = {}
        for model_name, model_data in self.models.items():
            metadata = model_data.get('metadata', {})
            info[model_name] = {
                'loaded': True,
                'train_date': metadata.get('train_date', 'Unknown'),
                'model_type': metadata.get('model_type', 'Unknown'),
                'metrics': metadata.get('metrics', {}),
                'features_count': len(metadata.get('features', []))
            }
        return info
