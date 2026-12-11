# SPop API (Backend)

FastAPI backend for the SPop application, using async SQLAlchemy, PostgreSQL, Alembic, and Keycloak for authentication and role/permission management.

## Prerequisites

- **Python 3.13+**
- **[`uv`](https://docs.astral.sh/uv/getting-started/installation/)**
- **PostgreSQL & Keycloak** running (via `docker compose up -d` from the repository root; see [../README.md](../README.md))

## Setup

1. Navigate to the backend directory and create your `.env` file:

   ```bash
   cd backend
   cp .env.example .env
   ```

2. Install dependencies with `uv`:

   ```bash
   uv sync
   ```

3. Configure `.env` with your Keycloak client credentials (see [Keycloak Configuration](#keycloak-configuration) below).

4. Apply database migrations:

   ```bash
   uv run alembic upgrade head
   ```

5. Start the development server:

   ```bash
   uv run uvicorn app.main:app --reload
   ```

The API will be available at http://localhost:8000 (interactive docs at http://localhost:8000/docs).

## Environment Variables

All settings are loaded from `backend/.env` via `app/core/config.py`:

| Variable | Description | Default / Example |
| --- | --- | --- |
| `PROJECT_NAME` | Application display name | `"Secours Populaire API"` |
| `DATABASE_URL` | Async PostgreSQL connection string | `"postgresql+asyncpg://spopuser:spop_password@localhost:5432/spop_db"` |
| `KEYCLOAK_URL` | Base URL of the Keycloak server | `"http://localhost:8080"` |
| `KEYCLOAK_REALM` | Keycloak realm name | `"spop"` |
| `KEYCLOAK_AUDIENCE` | Expected JWT audience | `"spop"` |
| `KEYCLOAK_JWT_ALGORITHMS` | Allowed JWT signing algorithms | `["RS256"]` |
| `KEYCLOAK_CLIENT_ID` | Client ID used for JWT role claims | `"spop"` |
| `KEYCLOAK_CLIENT_UUID` | Internal Keycloak UUID of the `spop` client (for role-mapping API calls) | — |
| `KEYCLOAK_ADMIN_CLIENT_ID` | Confidential backend service-account client ID | — |
| `KEYCLOAK_ADMIN_CLIENT_SECRET` | Confidential backend service-account client secret | — |

## Keycloak Configuration

1. **Application Client (`spop`)**:
   - Create the following application roles on the `spop` client (one per user):
     - `role:admin`
     - `role:manager`
     - `role:volunteer`
   - Create the permission roles on the `spop` client and assign them as composites to the appropriate application roles so access tokens include the permissions required by the API:
     - `create_user`, `read_users`, `update_user`, `delete_user`
     - `read_teams`, `manage_teams`
     - `read_maraudes`, `manage_maraudes`
     - `read_beneficiaries`, `manage_beneficiaries`
   - Copy the internal UUID of the `spop` client (from its URL in the Keycloak Admin Console) into `KEYCLOAK_CLIENT_UUID`.

2. **Backend Service-Account Client**:
   - Create a separate confidential client with **Service accounts roles** enabled.
   - Assign its service account the following `realm-management` client roles:
     - `query-users`
     - `manage-users`
     - `query-clients`
     - `view-clients`
   - Set `KEYCLOAK_ADMIN_CLIENT_ID` and `KEYCLOAK_ADMIN_CLIENT_SECRET` in `backend/.env`.

## Database Migrations (Alembic)

Apply all pending migrations:

```bash
uv run alembic upgrade head
```

Generate a new migration after modifying SQLAlchemy models:

```bash
uv run alembic revision --autogenerate -m "describe_your_change"
```

## Testing & Linting

Run the test suite:

```bash
uv run pytest
```

Run Ruff linter (and auto-fix issues):

```bash
uv run ruff check .
uv run ruff check . --fix
```
