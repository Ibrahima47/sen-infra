"""
Routes pour la gestion des infrastructures
"""

from fastapi import APIRouter, HTTPException, Depends, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from database import get_db
from models import Infrastructure
from schemas import InfrastructureSchema, InfrastructureCreateSchema
from config import APIMessages
from services.neo4j_sync import upsert_infrastructure, delete_infrastructure as neo4j_delete_infra

router = APIRouter()


@router.get("/infrastructures", response_model=List[InfrastructureSchema])
def get_infrastructures(
    skip: int = Query(0, ge=0, description="Nombre d'éléments à ignorer"),
    limit: int = Query(50, ge=1, le=1000, description="Nombre maximum d'éléments à retourner"),
    etat: Optional[str] = Query(None, description="Filtrer par état"),
    priorite: Optional[str] = Query(None, description="Filtrer par priorité"),
    region: Optional[str] = Query(None, description="Filtrer par région"),
    db: Session = Depends(get_db)
):
    """
    Récupère la liste des infrastructures avec filtres optionnels
    """
    query = db.query(Infrastructure)
    
    if etat:
        query = query.filter(Infrastructure.etat == etat)
    if priorite:
        query = query.filter(Infrastructure.priorite == priorite)
    if region:
        query = query.filter(Infrastructure.region == region)
    
    infrastructures = query.offset(skip).limit(limit).all()
    return infrastructures


@router.get("/infrastructures/{infra_id}", response_model=InfrastructureSchema)
def get_infrastructure(infra_id: int, db: Session = Depends(get_db)):
    """
    Récupère une infrastructure spécifique par son ID
    """
    infra = db.query(Infrastructure).filter(Infrastructure.id == infra_id).first()
    if not infra:
        raise HTTPException(status_code=404, detail=APIMessages.ERROR_NOT_FOUND)
    return infra


@router.post("/infrastructures", response_model=InfrastructureSchema, status_code=201)
def create_infrastructure(infra: InfrastructureCreateSchema, db: Session = Depends(get_db)):
    """
    Crée une nouvelle infrastructure
    """
    db_infra = Infrastructure(**infra.dict())
    db.add(db_infra)
    db.commit()
    db.refresh(db_infra)
    upsert_infrastructure(db_infra)
    return db_infra


@router.put("/infrastructures/{infra_id}", response_model=InfrastructureSchema)
def update_infrastructure(
    infra_id: int,
    infra: InfrastructureCreateSchema,
    db: Session = Depends(get_db)
):
    """
    Met à jour une infrastructure existante
    """
    db_infra = db.query(Infrastructure).filter(Infrastructure.id == infra_id).first()
    if not db_infra:
        raise HTTPException(status_code=404, detail=APIMessages.ERROR_NOT_FOUND)
    
    for key, value in infra.dict().items():
        setattr(db_infra, key, value)
    
    db.commit()
    db.refresh(db_infra)
    upsert_infrastructure(db_infra)
    return db_infra


@router.delete("/infrastructures/{infra_id}", status_code=204)
def delete_infrastructure(infra_id: int, db: Session = Depends(get_db)):
    """
    Supprime une infrastructure
    """
    db_infra = db.query(Infrastructure).filter(Infrastructure.id == infra_id).first()
    if not db_infra:
        raise HTTPException(status_code=404, detail=APIMessages.ERROR_NOT_FOUND)
    
    db.delete(db_infra)
    db.commit()
    neo4j_delete_infra(infra_id)
    return None
