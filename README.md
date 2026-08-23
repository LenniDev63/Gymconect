# Flex Trainer Lab (GymConnect v2)

O **Flex Trainer Lab** é uma plataforma completa para gestão de treinos e alunos, construída com uma arquitetura moderna, escalável e pronta para produção. e mais um projeto similar a outros que fiz antes mas agora em outra Stack usando um CMS no backend (strapi)

---

## Tech Stack

- **Frontend**: React + Vite + Tailwind CSS + GSAP (Animações).
- **Backend**: Strapi 5 (Headless CMS) + TypeScript.
- **Banco de Dados**: PostgreSQL (Produção) / SQLite (Desenvolvimento Local).
- **Infraestrutura**: Docker & Docker Compose.
- **Proxy/Servidor Web**: Nginx Alpine.

---

## Como Rodar o Projeto (Modo Produção/Docker)

Este é o modo recomendado para testar , mas usano o pnpm... Mas de todo forma o Docker será necessario.

1. **Pré-requisitos**:
   - Docker e Docker Compose instalados.

2. **Subir os containers**:
   Na raiz do projeto, execute:
   ```bash
   docker compose up --build -d
   ```

3. **Acessar os serviços**:
   - **Frontend**: [http://localhost](http://localhost3001) ou [http://localhost](http://localhost8001) 
   - **Strapi Admin**: [http://localhost:1337/admin](http://localhost:1337/admin)

---

## 🛠️ Configuração Inicial (Primeiro Acesso)

Após subir o Docker pela primeira vez, você precisa configurar os cargos e permissões no Strapi:

1. **Acesse o Admin**: Crie sua conta de administrador em `localhost:1337/admin`.
2. **Configurar Roles**:
   - Vá em `Settings` > `Users & Permissions Plugin` > `Roles`.
   - No cargo **Public**: Em `Auth`, marque `register`. Em `User`, marque `find` e `findOne`.
   - No cargo **Authenticated**: Em `User`, marque `me`, `find`, `findOne`, `count` e `update`.
3. **Mudar para Personal Trainer**:
   - Por padrão, novos usuários são criados como 'student'.
   - Para tornar um usuário um Personal, vá em `Content Manager` > `User`, edite o usuário e mude o campo `role_type` para `trainer`.

---

## Desenvolvimento Local (Sem Docker)

Se preferir rodar sem containers para um desenvolvimento mais rápido:

### Backend (Strapi)
```bash
cd backend
npm install
npm run develop
```

### Frontend (React)
```bash
npm install
npm run dev
```
*Nota: No modo local, o backend usará SQLite por padrão.*

---

## Variáveis de Ambiente

O projeto utiliza um sistema de injeção de variáveis em tempo de execução para o Docker.
Confira o arquivo `.env.example` na pasta `backend` para os segredos necessários:
- `STRAPI_URL`: URL do backend.
- `DATABASE_CLIENT`: postgres.
- `JWT_SECRET`: Segredo para autenticação.

---

## 📜 Licença

Este projeto é de uso exclusivo para o Flex Trainer Lab.
