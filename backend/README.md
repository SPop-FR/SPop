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

Settings are supplied through environment variables (or `backend/.env` for development) via `app/core/config.py`:

| Variable | Description | Default / Example |
| --- | --- | --- |
| `PROJECT_NAME` | Application display name | `"Secours Populaire API"` |
| `DATABASE_URL` | Async PostgreSQL connection string | `"postgresql+asyncpg://spopuser:spop_password@localhost:5432/spop_db"` |
| `KEYCLOAK_URL` | Public Keycloak base URL used for JWT issuer validation | `"http://localhost:8080"` |
| `KEYCLOAK_INTERNAL_URL` | Optional private Keycloak base URL used for JWKS and Admin API calls | `"http://keycloak:8080/auth"` (container deployment) |
| `KEYCLOAK_REALM` | Keycloak realm name | `"spop"` |
| `KEYCLOAK_AUDIENCE` | Expected JWT audience | `"spop"` |
| `KEYCLOAK_JWT_ALGORITHMS` | Allowed JWT signing algorithms | `["RS256"]` |
| `KEYCLOAK_CLIENT_ID` | Client ID used for JWT role claims | `"spop"` |
| `KEYCLOAK_CLIENT_UUID` | Optional UUID override; resolved by `KEYCLOAK_CLIENT_ID` if empty | `""` |
| `KEYCLOAK_ROLE_PREFIX` | Prefix used to identify application roles | `"role:"` |
| `KEYCLOAK_ADMIN_CLIENT_ID` | Confidential backend service-account client ID | `spop_backend` |
| `KEYCLOAK_ADMIN_CLIENT_SECRET` | Confidential backend service-account client secret | — |

## Keycloak Configuration

Run `docker compose run --rm keycloak-config-cli` from the repository root during initial setup. The versioned configuration in `infra/keycloak/spop-realm.json` provisions the realm, public frontend client, confidential backend service-account client, audience mapper and role catalog.

- The public `spop` client uses Authorization Code with PKCE S256 and no client secret. The backend validates the JWT signature, issuer, expiration and `spop` audience.
- The backend uses `spop_backend` and client credentials. Configure `KEYCLOAK_ADMIN_CLIENT_ID=spop_backend` and set `KEYCLOAK_ADMIN_CLIENT_SECRET` to the same value as `SPOP_BACKEND_CLIENT_SECRET` in the root environment file.
- The service account has `query-users` and `query-clients` on `realm-management`, scoped to its tokens. Fine-grained admin permissions (FGAP V2) allow the required user and `spop` client role-mapping operations. Do not assign `realm-admin`, `manage-users` or `view-clients` as a workaround.
- Keep `KEYCLOAK_CLIENT_UUID` empty unless an explicit override is required. In a container deployment the public issuer and private Admin API/JWKS URL are separate. The Admin API client normalizes its trailing slash to preserve a path such as `/auth`.

The business roles are `role:admin`, `role:manager`, `role:volunteer` and `role:pending`. The backend expects a single business role per user and uses the `priority` and `default` attributes to reconcile roles. `role:pending` is application-default metadata, not a Keycloak automatic default-role assignment.

The current permission catalog is:

- `create_user`, `read_users`, `update_user`, `delete_user`
- `read_teams`, `manage_teams`
- `read_maraudes`, `manage_maraudes`
- `read_beneficiaries`, `manage_beneficiaries`

Configure business-role composites according to the agreed authorization matrix. Adding a Keycloak permission alone does not implement a permission check in the API. See the [deployment guide](../docs/deployment.md) for safe updates and credential rotation.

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
