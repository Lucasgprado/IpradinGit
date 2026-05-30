from sqlalchemy import Column, Integer, String, DateTime, Boolean
from app.database import Base
import datetime

class User(Base):
    __tablename__ = "usuarios"

    id           = Column(Integer,  primary_key=True, index=True, autoincrement=True)
    nome         = Column(String(150), nullable=False)
    email        = Column(String(150), unique=True, nullable=False)
    senha        = Column(String(255), nullable=False)
    cpf          = Column(String(14),  unique=True, nullable=True)
    telefone     = Column(String(20),  nullable=True)
    is_admin     = Column(Boolean, default=False, nullable=False)
    data_criacao = Column(DateTime, default=datetime.datetime.utcnow)