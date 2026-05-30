from pydantic import BaseModel
from typing import Optional
import datetime

class RefeicaoCreate(BaseModel):
    nome:           str
    descricao:      Optional[str] = None
    preco:          float
    imagem_url:     Optional[str] = None
    categoria:      Optional[str] = None
    restaurante_id: int

class RefeicaoUpdate(BaseModel):
    nome:       Optional[str]   = None
    descricao:  Optional[str]   = None
    preco:      Optional[float] = None
    imagem_url: Optional[str]   = None
    categoria:  Optional[str]   = None

class RefeicaoResponse(BaseModel):
    id:             int
    nome:           str
    descricao:      Optional[str]
    preco:          float
    imagem_url:     Optional[str]
    categoria:      Optional[str]
    restaurante_id: int
    data_criacao:   datetime.datetime

    class Config:
        from_attributes = True
