# SPop

Maraude management application for **Secours Populaire**, built with a FastAPI backend, an Angular frontend, PostgreSQL, and Keycloak for authentication and role-based access control.

## Tech Stack

- **Backend**: Python 3.13+, FastAPI, SQLAlchemy (async), Alembic, `uv`
- **Frontend**: Angular 22, Tailwind CSS v4, Spartan NG, `keycloak-angular`
- **Database**: PostgreSQL 18 (with pgAdmin)
- **Auth**: Keycloak 26.8

## Prerequisites

- [Docker](https://docs.docker.com/get-docker/) and Docker Compose
- [Python 3.13+](https://www.python.org/downloads/) and [`uv`](https://docs.astral.sh/uv/getting-started/installation/)
- [Node.js 22+](https://nodejs.org/) and `npm`

## Repository Structure

```text
.
├── backend/             # FastAPI API, Alembic migrations, and pytest suite
├── frontend/            # Angular 22 application and Vitest suite
├── scripts/             # Utility scripts (API client generation, DB seeding)
├── docker-compose.yml   # Local PostgreSQL, pgAdmin, and Keycloak services
└── README.md
```

## Quickstart (Local Development)

### 1. Start Infrastructure Services

From the repository root, start PostgreSQL, pgAdmin, and Keycloak:

```bash
docker compose up -d
```

This starts the following local services:

| Service | URL / Port | Default Credentials |
| --- | --- | --- |
| PostgreSQL (App DB) | `localhost:5432` (`spop_db`) | `spopuser` / `spop_password` |
| pgAdmin | http://localhost:5050 | `admin@spop.fr` / `admin` |
| Keycloak | http://localhost:8080 | `admin` / `admin` |
| PostgreSQL (Keycloak DB) | `localhost:5434` (`keycloak`) | `keycloak` / `keycloak_password` |

### 2. Configure Keycloak

Open the Keycloak Admin Console at http://localhost:8080, sign in with `admin` / `admin`, and set up:

1. **Realm**: Create a realm named `spop`.
2. **Frontend public client**: Create a client `spop` (OpenID Connect, public client with PKCE/standard flow enabled, valid redirect URIs `http://localhost:4200/*`, web origins `http://localhost:4200`).
3. **Roles & permissions**: On the `spop` client, create the application roles (`role:admin`, `role:manager`, `role:volunteer`) and permission roles, composing each application role with its permissions.
4. **Backend service-account client**: Create a separate confidential client with **Service accounts roles** enabled and assign the `realm-management` roles (`query-users`, `manage-users`, `query-clients`, `view-clients`).

See [backend/README.md](backend/README.md#keycloak-configuration) for the full list of roles, permissions, and environment variables.

### 3. Set Up and Run the Backend

```bash
cd backend
cp .env.example .env
# Fill in KEYCLOAK_CLIENT_UUID, KEYCLOAK_ADMIN_CLIENT_ID, and KEYCLOAK_ADMIN_CLIENT_SECRET in .env
uv sync
uv run alembic upgrade head
uv run uvicorn app.main:app --reload
```

For full backend instructions (environment variables, migrations, tests, and linting), see [backend/README.md](backend/README.md).

### 4. Set Up and Run the Frontend

In a separate terminal:

```bash
cd frontend
npm install
npm start
```

The Angular dev server proxies `/api` requests to `http://localhost:8000` (configured in `frontend/proxy.conf.json`). For full frontend instructions (build, tests, and linting), see [frontend/README.md](frontend/README.md).

## Local URLs

- **Frontend**: http://localhost:4200
- **Backend API (Swagger UI)**: http://localhost:8000/docs
- **Keycloak Admin Console**: http://localhost:8080
- **pgAdmin**: http://localhost:5050
