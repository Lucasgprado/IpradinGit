from pydantic import BaseModel, EmailStr
from typing import Optional
import datetime

class UsuarioCreate(BaseModel):
    nome:     str
    email:    str
    senha:    str
    cpf:      Optional[str] = None
    telefone: Optional[str] = None

class UsuarioLogin(BaseModel):
    email: str
    senha: str

class UsuarioResponse(BaseModel):
    id:           int
    nome:         str
    email:        str
    cpf:          Optional[str]
    telefone:     Optional[str]
    is_admin:     bool
    data_criacao: datetime.datetime

    class Config:
        from_attributes = True