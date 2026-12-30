# SPop App (Frontend)

Angular 22 frontend for the SPop application, styled with Tailwind CSS v4 and Spartan NG (`@spartan-ng/brain` / `@spartan-ng/helm`), with Keycloak authentication via `keycloak-angular`.

## Prerequisites

- **Node.js 22+** and **npm**
- **Backend API** running on `http://localhost:8000` (see [../backend/README.md](../backend/README.md))
- **Keycloak** running on `http://localhost:8080` with the `spop` realm and `spop` client configured (see [../README.md](../README.md))

## Project Structure

```text
src/app/
├── client/      # Auto-generated OpenAPI SDK (@hey-api/openapi-ts) — do not edit
├── core/        # Global infrastructure (auth, guards, interceptors, layout, models, services)
└── features/    # Domain features (beneficiaries, admin/users, admin/teams, admin/maraudes)
    ├── pages/       # Route-level screen components
    ├── components/  # Reusable feature UI components
    └── data/        # Enums, state stores (calling the generated SDK)
```

## Setup & Development Server

1. Install dependencies:

   ```bash
   cd frontend
   npm install
   ```

2. Start the development server:

   ```bash
   npm start
   ```

The app is served at http://localhost:4200/. In development, `/api` requests are proxied to `http://localhost:8000` via `proxy.conf.json`.

## Build

The versioned production configuration uses same-origin `/api` and `/auth` paths. Caddy routes these requests in `compose.prod.yml`, so the same frontend image can be reused for different deployment domains. The Angular development configuration continues to use Keycloak on `http://localhost:8080`.

Compile a production build into `dist/`:

```bash
npm run build
```

## Testing & Linting

Run unit tests (Vitest via Angular CLI):

```bash
npm test
```

Run tests once without watch mode (with optional coverage):

```bash
npm test -- --watch=false
npm test -- --watch=false --coverage
```

Run ESLint (Linter):

```bash
npm run lint
```

Run Prettier (Formatter):

```bash
npx prettier --write src/app/
```

Run Knip (Detect dead code):

```bash
npx knip
```

## API Client Generation

The typed Angular SDK in `src/app/client/` is generated from `openapi.json` using [`@hey-api/openapi-ts`](https://heyapi.dev/) (configured in `openapi-ts.config.ts`).

To refresh `openapi.json` from the FastAPI backend, regenerate the client, and run ESLint, run from the repository root:

```bash
./scripts/generate-client.sh
```

If `openapi.json` is already up to date, you can regenerate directly from `frontend/`:

```bash
npm run generate-client
```

## UI Components (Spartan NG)

To migrate or update Helm UI libraries in `libs/ui`:

```bash
npx ng g @spartan-ng/cli:migrate-helm-libraries
```
