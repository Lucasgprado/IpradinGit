from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.restaurante import Restaurante
from app.schemas.restaurante_schema import RestauranteCreate, RestauranteUpdate, RestauranteResponse

router = APIRouter()


# ── CREATE ───────────────────────────────────────────────────────────────────
@router.post("/", response_model=RestauranteResponse, status_code=201)
def criar_restaurante(dados: RestauranteCreate, db: Session = Depends(get_db)):
    restaurante = Restaurante(**dados.model_dump())
    try:
        db.add(restaurante)
        db.commit()
        db.refresh(restaurante)
        return restaurante
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Erro ao salvar: {str(e)}")


# ── READ ALL ─────────────────────────────────────────────────────────────────
@router.get("/", response_model=list[RestauranteResponse])
def listar_restaurantes(db: Session = Depends(get_db)):
    return db.query(Restaurante).all()


# ── READ ONE ─────────────────────────────────────────────────────────────────
@router.get("/{restaurante_id}", response_model=RestauranteResponse)
def buscar_restaurante(restaurante_id: int, db: Session = Depends(get_db)):
    restaurante = db.query(Restaurante).filter(Restaurante.id == restaurante_id).first()
    if not restaurante:
        raise HTTPException(status_code=404, detail="Restaurante não encontrado")
    return restaurante


# ── UPDATE ───────────────────────────────────────────────────────────────────
@router.put("/{restaurante_id}", response_model=RestauranteResponse)
def atualizar_restaurante(restaurante_id: int, dados: RestauranteUpdate, db: Session = Depends(get_db)):
    restaurante = db.query(Restaurante).filter(Restaurante.id == restaurante_id).first()
    if not restaurante:
        raise HTTPException(status_code=404, detail="Restaurante não encontrado")

    # Atualiza apenas os campos enviados (partial update)
    for campo, valor in dados.model_dump(exclude_unset=True).items():
        setattr(restaurante, campo, valor)

    db.commit()
    db.refresh(restaurante)
    return restaurante


# ── DELETE ───────────────────────────────────────────────────────────────────
@router.delete("/{restaurante_id}")
def deletar_restaurante(restaurante_id: int, db: Session = Depends(get_db)):
    restaurante = db.query(Restaurante).filter(Restaurante.id == restaurante_id).first()
    if not restaurante:
        raise HTTPException(status_code=404, detail="Restaurante não encontrado")

    db.delete(restaurante)
    db.commit()
    return {"message": f"Restaurante '{restaurante.nome}' deletado com sucesso"}