from pydantic import BaseModel
from typing import Optional
import datetime

class RestauranteCreate(BaseModel):
    nome:          str
    descricao:     Optional[str]   = None
    endereco:      str
    telefone:      Optional[str]   = None
    categoria:     Optional[str]   = None
    imagem_url:    Optional[str]   = None
    avaliacao:     Optional[float] = None
    tempo_entrega: Optional[str]   = None

class RestauranteUpdate(BaseModel):
    nome:          Optional[str]   = None
    descricao:     Optional[str]   = None
    endereco:      Optional[str]   = None
    telefone:      Optional[str]   = None
    categoria:     Optional[str]   = None
    imagem_url:    Optional[str]   = None
    avaliacao:     Optional[float] = None
    tempo_entrega: Optional[str]   = None

class RestauranteResponse(BaseModel):
    id:            int
    nome:          str
    descricao:     Optional[str]
    endereco:      str
    telefone:      Optional[str]
    categoria:     Optional[str]
    imagem_url:    Optional[str]
    avaliacao:     Optional[float]
    tempo_entrega: Optional[str]
    data_criacao:  datetime.datetime

    class Config:
        from_attributes = True