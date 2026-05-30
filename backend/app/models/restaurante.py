from sqlalchemy import Column, Integer, String, DateTime, Text, Float
from app.database import Base
import datetime

class Restaurante(Base):
    __tablename__ = "restaurantes"

    id            = Column(Integer, primary_key=True, index=True, autoincrement=True)
    nome          = Column(String(150), nullable=False)
    descricao     = Column(Text, nullable=True)
    endereco      = Column(String(255), nullable=False)
    telefone      = Column(String(20),  nullable=True)
    categoria     = Column(String(100), nullable=True)
    imagem_url    = Column(String(500), nullable=True)
    avaliacao     = Column(Float,       nullable=True)   # ex: 4.8
    tempo_entrega = Column(String(50),  nullable=True)   # ex: "25–35 min"
    data_criacao  = Column(DateTime, default=datetime.datetime.utcnow)