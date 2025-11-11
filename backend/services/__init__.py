"""
Services backend (connecteurs externes, logique métier partagée).
"""

from .neo4j_client import get_neo4j_driver, close_neo4j_driver  # noqa: F401
