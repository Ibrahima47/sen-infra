"""
Modèles de base de données pour SENInfra
"""

from .infrastructure import Infrastructure
from .projet import Projet
from .impact_territorial import ImpactTerritorial
from .tendance_degradation import TendanceDegradation

__all__ = [
    'Infrastructure',
    'Projet',
    'ImpactTerritorial',
    'TendanceDegradation'
]