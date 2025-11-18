"""
Routes pour la gestion des projets
"""

from fastapi import APIRouter, HTTPException, Depends, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from database import get_db
from models import Projet
from schemas import ProjetSchema, ProjetCreateSchema
from config import APIMessages
from services.neo4j_sync import upsert_projet, delete_projet as neo4j_delete_projet

router = APIRouter()


@router.get("/projets", response_model=List[ProjetSchema])
def get_projets(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    statut: Optional[str] = Query(None, description="Filtrer par statut"),
    region: Optional[str] = Query(None, description="Filtrer par région"),
    db: Session = Depends(get_db)
):
    """
    Récupère la liste des projets avec filtres optionnels
    """
    query = db.query(Projet)
    
    if statut:
        query = query.filter(Projet.statut == statut)
    if region:
        query = query.filter(Projet.region == region)
    
    projets = query.offset(skip).limit(limit).all()
    return projets


@router.get("/projets/{projet_id}", response_model=ProjetSchema)
def get_projet(projet_id: int, db: Session = Depends(get_db)):
    """
    Récupère un projet spécifique par son ID
    """
    projet = db.query(Projet).filter(Projet.id == projet_id).first()
    if not projet:
        raise HTTPException(status_code=404, detail=APIMessages.ERROR_NOT_FOUND)
    return projet


@router.post("/projets", response_model=ProjetSchema, status_code=201)
def create_projet(projet: ProjetCreateSchema, db: Session = Depends(get_db)):
    """
    Crée un nouveau projet
    """
    db_projet = Projet(**projet.dict())
    db.add(db_projet)
    db.commit()
    db.refresh(db_projet)
    upsert_projet(db_projet)
    return db_projet


@router.put("/projets/{projet_id}", response_model=ProjetSchema)
def update_projet(
    projet_id: int,
    projet: ProjetCreateSchema,
    db: Session = Depends(get_db)
):
    """
    Met à jour un projet existant
    """
    db_projet = db.query(Projet).filter(Projet.id == projet_id).first()
    if not db_projet:
        raise HTTPException(status_code=404, detail=APIMessages.ERROR_NOT_FOUND)
    
    for key, value in projet.dict().items():
        setattr(db_projet, key, value)
    
    db.commit()
    db.refresh(db_projet)
    upsert_projet(db_projet)
    return db_projet


@router.delete("/projets/{projet_id}", status_code=204)
def delete_projet(projet_id: int, db: Session = Depends(get_db)):
    """
    Supprime un projet
    """
    db_projet = db.query(Projet).filter(Projet.id == projet_id).first()
    if not db_projet:
        raise HTTPException(status_code=404, detail=APIMessages.ERROR_NOT_FOUND)
    
    db.delete(db_projet)
    db.commit()
    neo4j_delete_projet(projet_id)
    return None


@router.get("/projets/region/{region}", response_model=List[ProjetSchema])
def get_projets_by_region(region: str, db: Session = Depends(get_db)):
    """
    Récupère tous les projets d'une région spécifique
    """
    projets = db.query(Projet).filter(Projet.region == region).all()
    return projets


@router.get("/projets/statut/{statut}", response_model=List[ProjetSchema])
def get_projets_by_statut(statut: str, db: Session = Depends(get_db)):
    """
    Récupère tous les projets avec un statut spécifique
    """
    projets = db.query(Projet).filter(Projet.statut == statut).all()
    return projets
