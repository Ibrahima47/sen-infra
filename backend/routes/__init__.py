"""
Routes de l'API SENInfra
"""

from .infrastructures import router as infrastructures_router
from .projets import router as projets_router
from .statistiques import router as statistiques_router
from .predictions import router as predictions_router
from .graph import router as graph_router
from .dashboard import router as dashboard_router

__all__ = [
    'infrastructures_router',
    'projets_router',
    'statistiques_router',
    'predictions_router',
    'graph_router',
    'dashboard_router'
]
