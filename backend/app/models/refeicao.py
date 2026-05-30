from sqlalchemy import Column, Integer, String, DateTime, Text, Float, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base
import datetime

class Refeicao(Base):
    __tablename__ = "refeicoes"

    id             = Column(Integer, primary_key=True, index=True, autoincrement=True)
    nome           = Column(String(150), nullable=False)
    descricao      = Column(Text, nullable=True)
    preco          = Column(Float,       nullable=False)
    imagem_url     = Column(String(500), nullable=True)
    categoria      = Column(String(100), nullable=True)   # ex: Prato principal, Sobremesa
    restaurante_id = Column(Integer, ForeignKey("restaurantes.id"), nullable=False)
    data_criacao   = Column(DateTime, default=datetime.datetime.utcnow)

    # Relacionamento para acessar dados do restaurante facilmente
    restaurante = relationship("Restaurante", backref="refeicoes")