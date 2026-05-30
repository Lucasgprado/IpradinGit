from sqlalchemy import Column, Integer, String, DateTime, Float, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.database import Base
import datetime

# Importa os outros models para garantir que o SQLAlchemy
# já conhece as tabelas antes de criar as FKs
from app.models.user import User
from app.models.restaurante import Restaurante
from app.models.refeicao import Refeicao

class Pedido(Base):
    __tablename__ = "pedidos"

    id               = Column(Integer, primary_key=True, index=True, autoincrement=True)
    usuario_id       = Column(Integer, ForeignKey("usuarios.id"),     nullable=False)
    restaurante_id   = Column(Integer, ForeignKey("restaurantes.id"), nullable=False)
    status           = Column(String(30),  default="pendente", nullable=False)
    endereco_entrega = Column(String(300), nullable=False)
    total            = Column(Float,  nullable=False)
    observacao       = Column(Text,   nullable=True)
    forma_pagamento  = Column(String(30),  nullable=True)
    frete            = Column(Float,  nullable=True, default=0.0)
    data_criacao     = Column(DateTime, default=datetime.datetime.utcnow)
    data_atualizacao = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    usuario     = relationship("User",        backref="pedidos")
    restaurante = relationship("Restaurante", backref="pedidos")
    itens       = relationship("ItemPedido",  backref="pedido", cascade="all, delete-orphan")


class ItemPedido(Base):
    __tablename__ = "itens_pedido"

    id          = Column(Integer, primary_key=True, index=True, autoincrement=True)
    pedido_id   = Column(Integer, ForeignKey("pedidos.id"),   nullable=False)
    refeicao_id = Column(Integer, ForeignKey("refeicoes.id"), nullable=False)
    quantidade  = Column(Integer, nullable=False, default=1)
    preco_unit  = Column(Float,   nullable=False)

    refeicao = relationship("Refeicao", backref="itens_pedido")