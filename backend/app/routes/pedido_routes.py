from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.pedido import Pedido, ItemPedido
from app.models.user import User
from app.models.restaurante import Restaurante
from app.schemas.pedido_schema import PedidoCreate, PedidoStatusUpdate, PedidoResponse

router = APIRouter()

STATUS_VALIDOS = ["pendente", "confirmado", "em_preparo", "a_caminho", "entregue", "cancelado"]


# ── CREATE ────────────────────────────────────────────────────────────────────
@router.post("/", response_model=PedidoResponse, status_code=201)
def criar_pedido(dados: PedidoCreate, db: Session = Depends(get_db)):
    # Valida se usuário e restaurante existem
    if not db.query(User).filter(User.id == dados.usuario_id).first():
        raise HTTPException(status_code=404, detail="Usuário não encontrado")
    if not db.query(Restaurante).filter(Restaurante.id == dados.restaurante_id).first():
        raise HTTPException(status_code=404, detail="Restaurante não encontrado")

    pedido = Pedido(
        usuario_id=dados.usuario_id,
        restaurante_id=dados.restaurante_id,
        endereco_entrega=dados.endereco_entrega,
        total=dados.total,
        observacao=dados.observacao,
        status="pendente",
    )

    try:
        db.add(pedido)
        db.flush()  # gera o ID do pedido sem commitar ainda

        # Adiciona os itens vinculados ao pedido
        for item in dados.itens:
            db.add(ItemPedido(
                pedido_id=pedido.id,
                refeicao_id=item.refeicao_id,
                quantidade=item.quantidade,
                preco_unit=item.preco_unit,
            ))

        db.commit()
        db.refresh(pedido)
        return pedido
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Erro ao criar pedido: {str(e)}")


# ── READ ALL ──────────────────────────────────────────────────────────────────
@router.get("/", response_model=list[PedidoResponse])
def listar_pedidos(db: Session = Depends(get_db)):
    return db.query(Pedido).order_by(Pedido.data_criacao.desc()).all()


# ── READ BY USUARIO ───────────────────────────────────────────────────────────
@router.get("/usuario/{usuario_id}", response_model=list[PedidoResponse])
def pedidos_do_usuario(usuario_id: int, db: Session = Depends(get_db)):
    return db.query(Pedido).filter(
        Pedido.usuario_id == usuario_id
    ).order_by(Pedido.data_criacao.desc()).all()


# ── READ ONE ──────────────────────────────────────────────────────────────────
@router.get("/{pedido_id}", response_model=PedidoResponse)
def buscar_pedido(pedido_id: int, db: Session = Depends(get_db)):
    pedido = db.query(Pedido).filter(Pedido.id == pedido_id).first()
    if not pedido:
        raise HTTPException(status_code=404, detail="Pedido não encontrado")
    return pedido


# ── UPDATE STATUS ─────────────────────────────────────────────────────────────
@router.patch("/{pedido_id}/status", response_model=PedidoResponse)
def atualizar_status(pedido_id: int, dados: PedidoStatusUpdate, db: Session = Depends(get_db)):
    if dados.status not in STATUS_VALIDOS:
        raise HTTPException(
            status_code=400,
            detail=f"Status inválido. Use: {', '.join(STATUS_VALIDOS)}"
        )

    pedido = db.query(Pedido).filter(Pedido.id == pedido_id).first()
    if not pedido:
        raise HTTPException(status_code=404, detail="Pedido não encontrado")

    pedido.status = dados.status
    db.commit()
    db.refresh(pedido)
    return pedido


# ── CANCEL ────────────────────────────────────────────────────────────────────
@router.patch("/{pedido_id}/cancelar", response_model=PedidoResponse)
def cancelar_pedido(pedido_id: int, db: Session = Depends(get_db)):
    pedido = db.query(Pedido).filter(Pedido.id == pedido_id).first()
    if not pedido:
        raise HTTPException(status_code=404, detail="Pedido não encontrado")
    if pedido.status in ["entregue", "cancelado"]:
        raise HTTPException(status_code=400, detail=f"Pedido já está {pedido.status}")

    pedido.status = "cancelado"
    db.commit()
    db.refresh(pedido)
    return pedido


# ── DELETE ────────────────────────────────────────────────────────────────────
@router.delete("/{pedido_id}")
def deletar_pedido(pedido_id: int, db: Session = Depends(get_db)):
    pedido = db.query(Pedido).filter(Pedido.id == pedido_id).first()
    if not pedido:
        raise HTTPException(status_code=404, detail="Pedido não encontrado")

    db.delete(pedido)
    db.commit()
    return {"message": f"Pedido #{pedido_id} deletado com sucesso"}