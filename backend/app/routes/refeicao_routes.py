from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.refeicao import Refeicao
from app.models.restaurante import Restaurante
from app.schemas.refeicao_schema import RefeicaoCreate, RefeicaoUpdate, RefeicaoResponse

router = APIRouter()


# ── CREATE ───────────────────────────────────────────────────────────────────
@router.post("/", response_model=RefeicaoResponse, status_code=201)
def criar_refeicao(dados: RefeicaoCreate, db: Session = Depends(get_db)):
    # Valida se o restaurante existe antes de criar a refeição
    restaurante = db.query(Restaurante).filter(Restaurante.id == dados.restaurante_id).first()
    if not restaurante:
        raise HTTPException(status_code=404, detail="Restaurante não encontrado")

    refeicao = Refeicao(**dados.model_dump())
    try:
        db.add(refeicao)
        db.commit()
        db.refresh(refeicao)
        return refeicao
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Erro ao salvar: {str(e)}")


# ── READ ALL ─────────────────────────────────────────────────────────────────
@router.get("/", response_model=list[RefeicaoResponse])
def listar_refeicoes(db: Session = Depends(get_db)):
    return db.query(Refeicao).all()


# ── READ BY RESTAURANTE ──────────────────────────────────────────────────────
@router.get("/restaurante/{restaurante_id}", response_model=list[RefeicaoResponse])
def refeicoes_por_restaurante(restaurante_id: int, db: Session = Depends(get_db)):
    return db.query(Refeicao).filter(Refeicao.restaurante_id == restaurante_id).all()


# ── READ ONE ─────────────────────────────────────────────────────────────────
@router.get("/{refeicao_id}", response_model=RefeicaoResponse)
def buscar_refeicao(refeicao_id: int, db: Session = Depends(get_db)):
    refeicao = db.query(Refeicao).filter(Refeicao.id == refeicao_id).first()
    if not refeicao:
        raise HTTPException(status_code=404, detail="Refeição não encontrada")
    return refeicao


# ── UPDATE ───────────────────────────────────────────────────────────────────
@router.put("/{refeicao_id}", response_model=RefeicaoResponse)
def atualizar_refeicao(refeicao_id: int, dados: RefeicaoUpdate, db: Session = Depends(get_db)):
    refeicao = db.query(Refeicao).filter(Refeicao.id == refeicao_id).first()
    if not refeicao:
        raise HTTPException(status_code=404, detail="Refeição não encontrada")

    for campo, valor in dados.model_dump(exclude_unset=True).items():
        setattr(refeicao, campo, valor)

    db.commit()
    db.refresh(refeicao)
    return refeicao


# ── DELETE ───────────────────────────────────────────────────────────────────
@router.delete("/{refeicao_id}")
def deletar_refeicao(refeicao_id: int, db: Session = Depends(get_db)):
    refeicao = db.query(Refeicao).filter(Refeicao.id == refeicao_id).first()
    if not refeicao:
        raise HTTPException(status_code=404, detail="Refeição não encontrada")

    db.delete(refeicao)
    db.commit()
    return {"message": f"Refeição '{refeicao.nome}' deletada com sucesso"}