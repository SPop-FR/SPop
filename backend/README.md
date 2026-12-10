# SPop-api

## Stack Technique
Backend : Python 3.13, FastAPI, PostgreSQL 18, gestionnaire de paquets uv.

API Backend pour l'application de maraude SPop (FastAPI / PostgreSQL).

## Créer l'environnement virtuel et installer les dépendances
### 1. Créer et activer le .venv avec Python 3.13
py -3.13 -m venv .venv
.venv\Scripts\activate

### 2. Se placer dans le dossier API et installer uv + les dépendances
cd SPop-api
pip install uv
uv pip install -r pyproject.toml

## Base de données & Migrations (PostgreSQL)
alembic upgrade head

## To add all libraries
uv add fastapi uvicorn pydantic sqlalchemy psycopg2-binary

## Lancer le serveur de développement
uvicorn app.main:app --reload

## Keycloak role management
The `spop` client must provide one application role per user: `role:admin`,
`role:manager`, or `role:volunteer`. Assign the matching permission roles as
composites so access tokens include the permissions used by the API.

Configure a separate confidential client with service accounts enabled for the
backend. Grant its service account the Keycloak `realm-management` permissions
`query-users`, `manage-users`, `query-clients`, and `view-clients`, then set
`KEYCLOAK_ADMIN_CLIENT_ID` and `KEYCLOAK_ADMIN_CLIENT_SECRET` in `.env`.
`KEYCLOAK_CLIENT_ID` selects the client in JWT claims, and
`KEYCLOAK_CLIENT_UUID` is its internal Keycloak UUID for role-mapping requests.

## Install libraries to dev
uv add --dev httpx2

## Laucnh test
uv run pytest

## Ruff Lint
uv run ruff check .
fix check : uv run ruff check . --fix

## Alembic
uv run alembic revision --autogenerate -m "initial_migration_users"

## To generate SECRET_KEY
python -c "import secrets; print(secrets.token_hex(32))"