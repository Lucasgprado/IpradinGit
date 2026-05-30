from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from passlib.context import CryptContext

from app.database import get_db
from app.models.user import User
from app.schemas.usuario_schema import UsuarioCreate, UsuarioLogin, UsuarioResponse

router = APIRouter()

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def hash_senha(senha: str) -> str:
    return pwd_context.hash(senha)

def verificar_senha(senha_pura: str, senha_hash: str) -> bool:
    return pwd_context.verify(senha_pura, senha_hash)


# ── CREATE ──────────────────────────────────────────────────────────────────
@router.post("/register", response_model=UsuarioResponse, status_code=201)
def register_user(usuario: UsuarioCreate, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == usuario.email).first():
        raise HTTPException(status_code=400, detail="E-mail já cadastrado")

    if usuario.cpf and db.query(User).filter(User.cpf == usuario.cpf).first():
        raise HTTPException(status_code=400, detail="CPF já cadastrado")

    # Verifica se é o e-mail administrador
    is_admin = usuario.email.lower() == "pradoadmin@ipradin.com"

    novo_usuario = User(
        nome=usuario.nome,
        email=usuario.email,
        senha=hash_senha(usuario.senha),
        cpf=usuario.cpf or None,
        telefone=usuario.telefone or None,
        is_admin=is_admin,
    )

    try:
        db.add(novo_usuario)
        db.commit()
        db.refresh(novo_usuario)
        return novo_usuario
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Erro ao salvar no banco: {str(e)}")


# ── LOGIN ────────────────────────────────────────────────────────────────────
@router.post("/login")
def login_user(credenciais: UsuarioLogin, db: Session = Depends(get_db)):
    usuario = db.query(User).filter(User.email == credenciais.email).first()

    if not usuario or not verificar_senha(credenciais.senha, usuario.senha):
        raise HTTPException(status_code=401, detail="E-mail ou senha incorretos")

    return {
        "message": "Login realizado com sucesso",
        "usuario": {
            "id":       usuario.id,
            "nome":     usuario.nome,
            "email":    usuario.email,
            "is_admin": usuario.is_admin,
        }
    }


# ── READ ALL ─────────────────────────────────────────────────────────────────
@router.get("/", response_model=list[UsuarioResponse])
def listar_usuarios(db: Session = Depends(get_db)):
    return db.query(User).all()


# ── READ ONE ─────────────────────────────────────────────────────────────────
@router.get("/{usuario_id}", response_model=UsuarioResponse)
def buscar_usuario(usuario_id: int, db: Session = Depends(get_db)):
    usuario = db.query(User).filter(User.id == usuario_id).first()
    if not usuario:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")
    return usuario


# ── UPDATE ───────────────────────────────────────────────────────────────────
@router.put("/{usuario_id}", response_model=UsuarioResponse)
def atualizar_usuario(usuario_id: int, dados: UsuarioCreate, db: Session = Depends(get_db)):
    usuario = db.query(User).filter(User.id == usuario_id).first()
    if not usuario:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")

    usuario.nome     = dados.nome
    usuario.email    = dados.email
    usuario.senha    = hash_senha(dados.senha)
    usuario.cpf      = dados.cpf
    usuario.telefone = dados.telefone

    db.commit()
    db.refresh(usuario)
    return usuario


# ── TORNAR ADMIN (por e-mail) ─────────────────────────────────────────────
@router.patch("/{usuario_id}/tornar-admin")
def tornar_admin(usuario_id: int, db: Session = Depends(get_db)):
    usuario = db.query(User).filter(User.id == usuario_id).first()
    if not usuario:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")
    usuario.is_admin = True
    db.commit()
    return {"message": f"{usuario.nome} agora é administrador"}


# ── DELETE ───────────────────────────────────────────────────────────────────
@router.delete("/{usuario_id}")
def deletar_usuario(usuario_id: int, db: Session = Depends(get_db)):
    usuario = db.query(User).filter(User.id == usuario_id).first()
    if not usuario:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")

    db.delete(usuario)
    db.commit()
    return {"message": f"Usuário '{usuario.nome}' deletado com sucesso"}