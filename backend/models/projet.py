"""
Modèle Projet pour la base de données
"""

from sqlalchemy import Column, Integer, String, Float, Date
from database import Base


class Projet(Base):
    """
    Représente un projet d'infrastructure en cours ou planifié
    """
    __tablename__ = "projets"
    
    id = Column(Integer, primary_key=True, index=True)
    nom = Column(String, index=True, nullable=False)
    avancement = Column(Float, nullable=False)  # 0-100
    budget = Column(Float, nullable=False)  # en milliards FCFA
    depense = Column(Float, nullable=False)  # en milliards FCFA
    delai = Column(Integer, nullable=False)  # en jours (positif = retard, négatif = avance)
    statut = Column(String, nullable=False)  # En cours, En retard, En avance, Terminé
    date_debut = Column(Date)
    date_fin_prevue = Column(Date)
    region = Column(String, index=True)
    description = Column(String)
    
    def __repr__(self):
        return f"<Projet(id={self.id}, nom='{self.nom}', statut='{self.statut}', avancement={self.avancement}%)>"
    
    def to_dict(self):
        """Convertit l'objet en dictionnaire"""
        return {
            'id': self.id,
            'nom': self.nom,
            'avancement': self.avancement,
            'budget': self.budget,
            'depense': self.depense,
            'delai': self.delai,
            'statut': self.statut,
            'date_debut': self.date_debut.isoformat() if self.date_debut else None,
            'date_fin_prevue': self.date_fin_prevue.isoformat() if self.date_fin_prevue else None,
            'region': self.region,
            'description': self.description
        }