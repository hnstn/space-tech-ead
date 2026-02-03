# Space.Tech EaD (Django API + React/Vite Frontend)

Plataforma EaD (MVP) com:
- **Backend:** Django + DRF (API), PostgreSQL, JWT
- **Login:** Google (ID Token) -> backend valida e retorna JWT
- **Frontend:** React (Vite) + Material UI (MUI), páginas: Home, Login, Perfil, Curso
- **Deploy recomendado:** Backend na **Koyeb** em `api.space.tech` e Frontend estático em `www.space.tech`

> Este repositório já vem com scaffold completo e dados demo via `seed_demo`.

---

## 1) Requisitos

- Python 3.12+
- Node 20+
- Docker (opcional, mas recomendado para dev rápido)

---

## 2) Rodar local (com Docker)

Na raiz:

```bash
docker compose up --build
```

- Backend: http://localhost:8000/api/
- Docs (Swagger): http://localhost:8000/api/docs/
- Frontend: http://localhost:5173

### Seed de dados (demo)
Em outro terminal:

```bash
docker compose exec backend python manage.py seed_demo
```

---

## 3) Rodar local (sem Docker)

### Backend
```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

cp .env.example .env
# edite .env com DATABASE_URL e GOOGLE_CLIENT_ID

python manage.py migrate
python manage.py seed_demo
python manage.py runserver 0.0.0.0:8000
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env
# edite .env com VITE_API_BASE_URL e VITE_GOOGLE_CLIENT_ID
npm run dev -- --host
```

---

## 4) Google Login (obrigatório)

Crie um projeto no Google Cloud Console e configure **Google Identity Services** (GIS).

Você precisa do **Client ID** (OAuth 2.0 Client ID).

Em produção:
- Authorized JavaScript origins:
  - https://www.space.tech
  - (opcional) https://space.tech
- Em desenvolvimento:
  - http://localhost:5173

O frontend usa o botão Google e envia o `credential` (ID Token) para o backend em:
- `POST /api/auth/google/`

O backend valida o token e retorna JWT.

---

## 5) Deploy na Koyeb (Backend + Postgres)

### 5.1 Criar banco Postgres
Na Koyeb:
- Databases -> Create Database Service (PostgreSQL)
- Copie a connection string e coloque em `DATABASE_URL`

### 5.2 Criar Web Service
- Create App -> Deploy from GitHub
- **Work directory:** `backend/` (monorepo)
- Use Dockerfile do backend
- Configure variáveis de ambiente (exemplo):

```
DJANGO_SECRET_KEY=...
DJANGO_DEBUG=0
DJANGO_ALLOWED_HOSTS=api.space.tech
DATABASE_URL=postgres://...
GOOGLE_CLIENT_ID=...
CORS_ALLOWED_ORIGINS=https://www.space.tech
CSRF_TRUSTED_ORIGINS=https://www.space.tech
```

### 5.3 Domínio `api.space.tech`
- Na Koyeb: Domains -> Add domain `api.space.tech`
- No DNS: crie um **CNAME** apontando para o hostname que a Koyeb informar (ex.: `xxxxx.koyeb.app`)

---

## 6) Deploy do Frontend (recomendado: Cloudflare Pages / Netlify / Vercel)

Build:
```bash
cd frontend
npm run build
```

Configure `VITE_API_BASE_URL=https://api.space.tech/api` no ambiente de build.

Aponte `www.space.tech` para o host do seu frontend (CNAME).

---

## 7) Endpoints principais

- `GET /api/home/` -> notícias + cursos em destaque
- `GET /api/courses/` -> lista de cursos
- `GET /api/courses/<id>/` -> curso + módulos + aulas
- `POST /api/courses/<id>/enroll/` -> matricular
- `GET /api/courses/<id>/status/` -> matriculado + progresso + aulas concluídas (auth)
- `POST /api/lessons/<id>/complete/` -> concluir aula (auth)
- `GET /api/me/` -> perfil + cursos matriculados + progresso (auth)
- `POST /api/auth/google/` -> login Google -> JWT
- `GET /api/health/` -> healthcheck

---

## 8) Segurança (produção)
O `settings.py` já está preparado para produção (HTTPS, cookies secure etc.) via flags em `.env`.
Revise `DJANGO_ALLOWED_HOSTS`, CORS/CSRF e mantenha `DEBUG=0` em produção.
