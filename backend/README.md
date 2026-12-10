# SPop-api

## Stack Technique
Backend : Python 3.13, FastAPI, PostgreSQL 18, gestionnaire de paquets uv.

API Backend pour l'application de maraude SPop (FastAPI / PostgreSQL).

## Installer les dépendances
uv sync --group dev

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