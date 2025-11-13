"""
Modèle TendanceDegradation pour la base de données
"""

from sqlalchemy import Column, Integer, String, Float
from database import Base


class TendanceDegradation(Base):
    """
    Représente la tendance de dégradation des infrastructures dans le temps
    Utilisé pour l'analyse prédictive et le suivi historique
    """
    __tablename__ = "tendance_degradation"
    
    id = Column(Integer, primary_key=True, index=True)
    mois = Column(String, nullable=False)  # Nom du mois
    annee = Column(Integer, nullable=False)
    risque_moyen = Column(Float, nullable=False)  # Risque moyen 0-100
    nombre_interventions = Column(Integer, nullable=False)
    cout_total = Column(Float, nullable=False)  # en milliards FCFA
    
    def __repr__(self):
        return f"<TendanceDegradation(mois='{self.mois}', annee={self.annee}, risque={self.risque_moyen})>"
    
    def to_dict(self):
        """Convertit l'objet en dictionnaire"""
        return {
            'id': self.id,
            'mois': self.mois,
            'annee': self.annee,
            'risque': self.risque_moyen,
            'interventions': self.nombre_interventions,
            'cout': self.cout_total
        }