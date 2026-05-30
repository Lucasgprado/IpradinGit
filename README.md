# IPradin 🍔

Sistema de delivery web inspirado no iFood, desenvolvido como projeto acadêmico.

**Aluno:** Lucas Gomes do Prado

---

## Sobre o projeto

O IPradin permite que usuários se cadastrem, escolham restaurantes, montem um carrinho de compras, realizem pedidos e acompanhem o status da entrega em tempo real. Administradores gerenciam restaurantes, refeições e usuários por meio de um painel protegido.

---

## Tecnologias utilizadas

**Frontend**
- React 18
- React Router DOM
- Framer Motion
- Lucide React
- Google OAuth (@react-oauth/google)

**Backend**
- Python 3.11+
- FastAPI
- SQLAlchemy
- Pydantic
- Passlib com bcrypt
- Uvicorn

**Banco de Dados**
- MySQL 8

---

## Como rodar o projeto

### Pré-requisitos

Antes de começar, você precisa ter instalado na sua máquina:

- [Node.js](https://nodejs.org) versão 18 ou superior
- [Python](https://python.org) versão 3.11 ou superior
- [MySQL](https://mysql.com) versão 8

---

### 1. Clone o repositório

```bash
git clone https://github.com/SEU_USUARIO/ipradin.git
cd ipradin
```

---

### 2. Configure o banco de dados

Abra o MySQL e execute o script de criação do banco:

```bash
mysql -u root -p < 04_script_sql.sql
```

Ou abra o arquivo `04_script_sql.sql` no MySQL Workbench e execute.

---

### 3. Configure e rode o Backend

```bash
# Entre na pasta do backend
cd backend

# Crie um ambiente virtual
python -m venv venv

# Ative o ambiente virtual
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Instale as dependências
pip install -r requirements.txt

# Rode o servidor
uvicorn app.main:app --reload
```

O backend estará disponível em: http://localhost:8000

A documentação da API estará em: http://localhost:8000/docs

---

### 4. Configure e rode o Frontend

Abra um novo terminal:

```bash
# Entre na pasta do frontend
cd frontend

# Instale as dependências
npm install

# Rode a aplicação
npm start
```

O sistema estará disponível em: http://localhost:3000

---

## Usuário administrador

Para acessar o painel administrativo, cadastre uma conta com o e-mail:

```
pradoadmin@ipradin.com
senhaforte
```

Esse e-mail recebe automaticamente o perfil de administrador.

O painel admin fica disponível em:
- http://localhost:3000/admin/restaurantes
- http://localhost:3000/admin/refeicoes
- http://localhost:3000/admin/usuarios

---

## Funcionalidades

- Cadastro e login de usuários
- Login com conta Google
- Listagem de restaurantes com busca e filtros
- Cardápio por restaurante com categorias
- Carrinho de compras global
- Finalização de pedido com endereço de entrega
- Acompanhamento do status do pedido em tempo real
- Painel administrativo com CRUD completo de usuários, restaurantes e refeições

---


Para rodar: coloque o mobile.html dentro da pasta frontend/public/ do seu projeto. Com o backend rodando, abra no navegador do celular acessando http://SEU_IP:3000/mobile.html (substitua pelo IP da sua máquina na rede).
