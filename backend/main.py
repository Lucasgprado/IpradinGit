from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import engine, Base

# Importa todos os models — ordem importa por causa das FKs
import app.models.user
import app.models.restaurante
import app.models.refeicao
import app.models.pedido

from app.routes import usuario_routes, restaurante_routes, refeicao_routes, pedido_routes

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="IPradin API",
    description="API do sistema de delivery IPradin",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(usuario_routes.router,     prefix="/usuarios",     tags=["Usuários"])
app.include_router(restaurante_routes.router, prefix="/restaurantes", tags=["Restaurantes"])
app.include_router(refeicao_routes.router,    prefix="/refeicoes",    tags=["Refeições"])
app.include_router(pedido_routes.router,      prefix="/pedidos",      tags=["Pedidos"])

@app.get("/")
def read_root():
    return {"message": "Bem-vindo à API do IPradin!"}