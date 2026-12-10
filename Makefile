# SPop — Common Commands

.PHONY: help dev backend-dev frontend-dev test lint map-validate map-index db-up db-down db-migrate

help:
	@echo "SPop — Common Commands"
	@echo ""
	@echo "Development:"
	@echo "  make dev           Start full stack (docker + backend + frontend)"
	@echo "  make backend-dev   Start backend only"
	@echo "  make frontend-dev  Start frontend only"
	@echo ""
	@echo "Database:"
	@echo "  make db-up         Start Postgres container"
	@echo "  make db-down       Stop Postgres container"
	@echo "  make db-migrate    Run Alembic migrations"
	@echo "  make db-revision   Create new migration (usage: make db-revision MSG='add column')"
	@echo ""
	@echo "Testing & Linting:"
	@echo "  make test          Run all tests"
	@echo "  make test-backend  Backend tests only"
	@echo "  make test-frontend Frontend tests only"
	@echo "  make lint          Lint all"
	@echo "  make lint-fix      Auto-fix lint issues"
	@echo ""
	@echo "ICM Map:"
	@echo "  make map-validate  Validate all map links"
	@echo "  make map-index     Rebuild all map indexes"
	@echo ""

# Development
dev: db-up backend-dev frontend-dev

backend-dev:
	cd backend && uv run uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

frontend-dev:
	cd frontend && npm run start

# Database
db-up:
	docker-compose up -d postgres

db-down:
	docker-compose down

db-migrate:
	cd backend && uv run alembic upgrade head

db-revision:
	cd backend && uv run alembic revision --autogenerate -m "$(MSG)"

# Testing
test: test-backend test-frontend

test-backend:
	cd backend && uv run pytest -v

test-frontend:
	cd frontend && npm run test -- --watch=false

# Linting
lint: lint-backend lint-frontend

lint-backend:
	cd backend && uv run ruff check .

lint-frontend:
	cd frontend && npx prettier --check . || true

lint-fix: lint-fix-backend lint-fix-frontend

lint-fix-backend:
	cd backend && uv run ruff check . --fix

lint-fix-frontend:
	cd frontend && npx prettier --write .

# ICM Map
map-validate:
	python -I map/_tools/links.py .

map-index:
	python -I map/_tools/index.py objects objects/backend objects/frontend objects/ui-kit processes processes/backend processes/frontend

# Docker full stack
docker-up:
	docker-compose up -d

docker-down:
	docker-compose down

docker-logs:
	docker-compose logs -f