"""
Modèle ImpactTerritorial pour la base de données
"""

from sqlalchemy import Column, Integer, String, Float
from database import Base


class ImpactTerritorial(Base):
    """
    Représente l'impact territorial des infrastructures par région
    Mesure l'accessibilité, l'emploi et les services
    """
    __tablename__ = "impact_territorial"
    
    id = Column(Integer, primary_key=True, index=True)
    region = Column(String, index=True, nullable=False)
    accessibilite = Column(Float, nullable=False)  # 0-100
    emploi = Column(Float, nullable=False)  # 0-100
    services = Column(Float, nullable=False)  # 0-100
    population = Column(Integer, nullable=False)
    densite_infra = Column(Float, nullable=False)  # infrastructures par 1000 habitants
    annee = Column(Integer, nullable=False)
    
    def __repr__(self):
        return f"<ImpactTerritorial(region='{self.region}', annee={self.annee}, accessibilite={self.accessibilite})>"
    
    def to_dict(self):
        """Convertit l'objet en dictionnaire"""
        return {
            'id': self.id,
            'region': self.region,
            'accessibilite': self.accessibilite,
            'emploi': self.emploi,
            'services': self.services,
            'population': self.population,
            'densite_infra': self.densite_infra,
            'annee': self.annee
        }
    
    def score_global(self):
        """Calcule un score global d'impact territorial"""
        return (self.accessibilite + self.emploi + self.services) / 3