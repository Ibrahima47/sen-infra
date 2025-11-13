"""
Modèle Infrastructure pour la base de données
"""

from sqlalchemy import Column, Integer, String, Float, Date, JSON
from database import Base


class Infrastructure(Base):
    """
    Représente une infrastructure (route, pont, port, aéroport, etc.)
    """
    __tablename__ = "infrastructures"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True, nullable=False)
    type = Column(String, nullable=False)  # Route, Pont, Port, Aéroport, Gare
    etat = Column(String, nullable=False)  # Bon, Moyen, Critique
    risque = Column(Float, nullable=False)  # 0-100
    priorite = Column(String, nullable=False)  # Basse, Moyenne, Haute
    longueur = Column(Float)  # en km
    latitude = Column(Float)
    longitude = Column(Float)
    last_inspection = Column(Date)
    region = Column(String, index=True)
    cout_maintenance = Column(Float)  # en milliards FCFA
    images = Column(JSON, default=list)  # URLs des photos associées
    
    def __repr__(self):
        return f"<Infrastructure(id={self.id}, name='{self.name}', type='{self.type}', etat='{self.etat}')>"
    
    def to_dict(self):
        """Convertit l'objet en dictionnaire"""
        return {
            'id': self.id,
            'name': self.name,
            'type': self.type,
            'etat': self.etat,
            'risque': self.risque,
            'priorite': self.priorite,
            'longueur': self.longueur,
            'latitude': self.latitude,
            'longitude': self.longitude,
            'last_inspection': self.last_inspection.isoformat() if self.last_inspection else None,
            'region': self.region,
            'cout_maintenance': self.cout_maintenance,
            'images': self.images or []
        }
