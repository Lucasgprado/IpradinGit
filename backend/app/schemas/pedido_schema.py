from pydantic import BaseModel
from typing import Optional, List
import datetime

# ── Item dentro do pedido ──────────────────────────────
class ItemPedidoCreate(BaseModel):
    refeicao_id: int
    quantidade:  int
    preco_unit:  float

class ItemPedidoResponse(BaseModel):
    id:          int
    refeicao_id: int
    quantidade:  int
    preco_unit:  float

    class Config:
        from_attributes = True

# ── Pedido ─────────────────────────────────────────────
class PedidoCreate(BaseModel):
    usuario_id:       int
    restaurante_id:   int
    endereco_entrega: str
    total:            float
    observacao:       Optional[str] = None
    forma_pagamento:  Optional[str] = None
    frete:            Optional[float] = 0.0
    itens:            List[ItemPedidoCreate]

class PedidoStatusUpdate(BaseModel):
    status: str  # pendente | confirmado | em_preparo | a_caminho | entregue | cancelado

class PedidoResponse(BaseModel):
    id:               int
    usuario_id:       int
    restaurante_id:   int
    status:           str
    endereco_entrega: str
    total:            float
    observacao:       Optional[str]
    forma_pagamento:  Optional[str]
    frete:            Optional[float]
    data_criacao:     datetime.datetime
    data_atualizacao: datetime.datetime
    itens:            List[ItemPedidoResponse] = []

    class Config:
        from_attributes = True