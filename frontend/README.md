# SPop App (Frontend)

Angular 22 frontend for the SPop application, styled with Tailwind CSS v4 and Spartan NG (`@spartan-ng/brain` / `@spartan-ng/helm`), with Keycloak authentication via `keycloak-angular`.

## Prerequisites

- **Node.js 22+** and **npm**
- **Backend API** running on `http://localhost:8000` (see [../backend/README.md](../backend/README.md))
- **Keycloak** running on `http://localhost:8080` with the `spop` realm and `spop` client configured (see [../README.md](../README.md))

## Project Structure

```text
src/app/
├── core/        # Global infrastructure (auth, guards, interceptors, layout, models, services)
└── features/    # Domain features (beneficiaries, admin/users, admin/teams, admin/maraudes)
    ├── pages/       # Route-level screen components
    ├── components/  # Reusable feature UI components
    ├── services/    # API HTTP services
    └── data/        # Models, mappers, and state stores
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

Run ESLint:

```bash
npm run lint
```

## UI Components (Spartan NG)

To migrate or update Helm UI libraries in `libs/ui`:

```bash
npx ng g @spartan-ng/cli:migrate-helm-libraries
```
