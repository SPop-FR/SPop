# SPop

Maraude management application for **Secours Populaire**, built with FastAPI, Angular, PostgreSQL and Keycloak.

## Tech stack

- Backend: Python 3.13+, FastAPI, async SQLAlchemy, Alembic and `uv`
- Frontend: Angular 22, Tailwind CSS and Spartan NG
- Database: PostgreSQL 18
- Identity: Keycloak 26.8, OpenID Connect and `keycloak-config-cli`
- Container deployment: Docker Compose and Caddy

## Repository structure

```text
.
├── backend/             # FastAPI API, Alembic migrations and tests
├── frontend/            # Angular application and tests
├── infra/keycloak/       # Versioned realm configuration
├── infra/proxy/          # Caddy reverse proxy configuration
├── scripts/             # Utility scripts
├── docker-compose.yml   # Local development infrastructure
├── compose.prod.yml     # Isolated container deployment
└── docs/deployment.md   # Installation, updates, credentials and rollback
```

## Local development

Prerequisites: Docker with Compose, Python 3.13+, `uv`, and a Node.js version compatible with the Angular project.

### 1. Start the infrastructure

Copy the root environment template to `.env`. Set the database and Keycloak administrator passwords, and generate a random `SPOP_BACKEND_CLIENT_SECRET`. Set `SPOP_FRONTEND_URL=http://localhost:4200`. Do not commit the resulting `.env`.

```bash
cp .env.example .env
# Edit .env before running the following commands.
docker compose up -d
docker compose run --rm keycloak-config-cli
```

The CLI initializes the `spop` realm, clients, roles, permissions and scoped service-account access from `infra/keycloak/spop-realm.json`. No database dump or manually created realm is required. Run the initial import on a new realm; for an existing customized realm, use the targeted update procedure in the [deployment guide](docs/deployment.md).

### 2. Run the backend

```bash
cd backend
cp .env.example .env
# Edit DATABASE_URL and KEYCLOAK_ADMIN_CLIENT_SECRET before continuing.
uv sync
uv run alembic upgrade head
uv run uvicorn app.main:app --reload
```

Set `KEYCLOAK_ADMIN_CLIENT_ID=spop_backend` and copy the root `SPOP_BACKEND_CLIENT_SECRET` into `KEYCLOAK_ADMIN_CLIENT_SECRET`. `DATABASE_URL` must match the development database credentials. Leave `KEYCLOAK_CLIENT_UUID` empty for automatic discovery; the other Keycloak settings use the defaults in the backend template.

### 3. Run the frontend

In a separate terminal:

```bash
cd frontend
npm ci
npm start
```

### 4. Create a test user

Open the Keycloak admin console, select the `spop` realm and create a user with a valid email address, first name, last name and password. Assign a single `role:` client role and the required permission roles from the **`spop` client**, not from `realm-management`. The first successful authentication provisions the user's local profile in PostgreSQL.

The role catalog and atomic permissions are provisioned automatically. Composite role assignments depend on the association's authorization policy; the initial catalog does not grant default business permissions. Never grant technical Keycloak administrator roles to an SPop application user.

| Service | Development URL |
| --- | --- |
| Frontend | http://localhost:4200 |
| Backend API docs | http://localhost:8000/docs |
| Keycloak admin console | http://localhost:8080 |
| pgAdmin | http://localhost:5050 |

See the [backend](backend/README.md) and [frontend](frontend/README.md) guides for detailed development instructions.

## Container deployment

Use `compose.prod.yml` with a separate `.env.prod` file. It runs the frontend, backend, Keycloak, both PostgreSQL databases and Caddy, with a one-shot configuration CLI. It has a separate Compose project and volumes from development. Only the reverse proxy publishes ports.

See the [deployment guide](docs/deployment.md) for a clean installation, local validation, targeted updates, credential rotation and rollback. The current local test uses HTTP on loopback; a real deployment requires HTTPS and the security review described there.
