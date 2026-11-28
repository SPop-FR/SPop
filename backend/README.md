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