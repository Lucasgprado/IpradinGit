# IPradin — Funcionalidades e Regras de Negócio

**Aluno:** Lucas Gomes do Prado  
**Projeto:** IPradin — Sistema de Delivery Web  

---

## 1. Visão Geral do Sistema

O IPradin é uma plataforma web de delivery de alimentos inspirada no iFood. O sistema permite que usuários se cadastrem, naveguem por restaurantes parceiros, montem um carrinho de compras, realizem pedidos e acompanhem o status da entrega em tempo real. Administradores gerenciam restaurantes, refeições e usuários através de um painel protegido.

---

## 2. Módulos do Sistema

### 2.1 Módulo de Autenticação

**Funcionalidades:**
- Cadastro de novo usuário com nome, e-mail, CPF, telefone e senha
- Login com e-mail e senha
- Login social com conta Google (OAuth 2.0)
- Logout com limpeza de sessão
- Persistência de sessão via localStorage

**Regras de Negócio:**
- RN01: O e-mail deve ser único no sistema. Tentativa de cadastro com e-mail já existente retorna erro 400.
- RN02: O CPF deve ser único no sistema. Tentativa de cadastro com CPF já existente retorna erro 400.
- RN03: A senha é armazenada com hash bcrypt — nunca em texto puro.
- RN04: O usuário com e-mail `pradoadmin@ipradin.com` recebe automaticamente o papel de administrador no cadastro.
- RN05: Após login bem-sucedido, os dados do usuário (id, nome, e-mail, is_admin) são salvos no localStorage e disponibilizados globalmente via Context API.
- RN06: No login com Google, o sistema tenta cadastrar o usuário com os dados do perfil Google. Se o e-mail já existir, realiza o login diretamente.

---

### 2.2 Módulo de Solicitação de Pedidos

**Funcionalidades:**
- Listagem de restaurantes cadastrados com filtro por categoria e busca por nome
- Visualização do cardápio de um restaurante com itens agrupados por categoria
- Adição e remoção de itens ao carrinho de compras
- Carrinho global sincronizado com o Navbar (badge com contagem de itens)
- Finalização do pedido com endereço de entrega e observações
- Acompanhamento do status do pedido em tempo real (atualização automática a cada 15 segundos)

**Regras de Negócio:**
- RN07: O usuário deve estar autenticado para finalizar um pedido. Caso não esteja, é redirecionado para a tela de login.
- RN08: O endereço de entrega é obrigatório para finalizar o pedido.
- RN09: Ao trocar de restaurante com itens no carrinho, o sistema solicita confirmação antes de limpar o carrinho anterior.
- RN10: O total do pedido é calculado automaticamente somando (preço unitário × quantidade) de cada item.
- RN11: Após a criação do pedido, o status inicial é sempre `pendente`.
- RN12: Os status válidos de um pedido são: `pendente`, `confirmado`, `em_preparo`, `a_caminho`, `entregue`, `cancelado`.
- RN13: Um pedido com status `entregue` ou `cancelado` não pode ser cancelado novamente.
- RN14: Na tela de acompanhamento, um pedido entregue exibe uma seção de avaliação com 1 a 5 estrelas.

---

### 2.3 Módulo Administrativo — CRUD de Contas (Usuários)

**Funcionalidades:**
- Listagem de todos os usuários cadastrados
- Cadastro de novo usuário pelo painel admin
- Edição de dados de um usuário existente
- Exclusão de usuário

**Regras de Negócio:**
- RN15: Apenas usuários com `is_admin = true` têm acesso ao painel administrativo.
- RN16: A senha é re-hasheada ao atualizar um usuário via painel admin.
- RN17: O painel exibe o total de usuários cadastrados e o resultado da busca atual.

---

### 2.4 Módulo Administrativo — CRUD de Restaurantes

**Funcionalidades:**
- Listagem de todos os restaurantes com busca por nome, categoria ou endereço
- Cadastro de novo restaurante com nome, categoria, endereço, telefone, imagem, avaliação e tempo de entrega
- Edição de restaurante existente
- Exclusão de restaurante (remove também todas as refeições vinculadas)

**Regras de Negócio:**
- RN18: O nome e o endereço são campos obrigatórios para cadastrar um restaurante.
- RN19: A avaliação deve ser um número decimal entre 0 e 5.
- RN20: Ao deletar um restaurante, todas as refeições vinculadas a ele são removidas em cascata pelo banco de dados.
- RN21: A URL da imagem é validada com um preview antes do salvamento.

---

### 2.5 Módulo Administrativo — CRUD de Refeições

**Funcionalidades:**
- Listagem de todas as refeições com filtro por restaurante e busca por nome ou categoria
- Cadastro de nova refeição vinculada a um restaurante
- Edição de refeição existente
- Exclusão de refeição

**Regras de Negócio:**
- RN22: Toda refeição deve estar obrigatoriamente vinculada a um restaurante existente.
- RN23: O nome e o preço são campos obrigatórios para cadastrar uma refeição.
- RN24: O preço é armazenado como número decimal (float) com duas casas de precisão.
- RN25: As categorias disponíveis são: Prato principal, Entrada, Sobremesa, Bebida, Hambúrguer, Pizza, Sushi, Salada, Lanche, Combo.

---

## 3. Fluxo Principal de Uso

1. Usuário acessa o sistema e realiza cadastro ou login (incluindo login com Google)
2. Na Home, visualiza restaurantes disponíveis buscados da API
3. Clica em um restaurante e navega pelo cardápio
4. Adiciona itens ao carrinho — o badge no Navbar atualiza em tempo real
5. Informa endereço de entrega e finaliza o pedido
6. É redirecionado para a tela de acompanhamento
7. O status do pedido é atualizado automaticamente a cada 15 segundos
8. Ao ser entregue, pode avaliar o pedido com 1 a 5 estrelas

---

## 4. Perfis de Usuário

| Perfil | Permissões |
|---|---|
| Visitante | Visualizar restaurantes e cardápios |
| Usuário autenticado | Realizar pedidos, acompanhar entregas |
| Administrador | Acesso total ao painel admin (usuários, restaurantes, refeições) |