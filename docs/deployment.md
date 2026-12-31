# Container deployment and Keycloak lifecycle

## Scope and separation

`docker-compose.yml` runs development infrastructure. `compose.prod.yml` runs the separate `spop-prod` project: reverse proxy, frontend, backend, application database, Keycloak database, and a one-shot `keycloak-config-cli` service (profile `iam`). The databases and Keycloak management interface have no published ports. The public application uses `/`, `/api`, and `/auth` on one origin; Caddy restricts the Keycloak administrative routes to configured source IP ranges.

The current implementation supports a bundled Keycloak instance. External Keycloak, release automation and the final business authorization matrix are outside the current installation scope.

## 1. First installation / local container validation

From the repository root:

1. Copy `.env.prod.example` to `.env.prod` and populate all empty password/secret values with unique cryptographically random hexadecimal strings (e.g. `openssl rand -hex 32`, or a password manager). The application database password must be URL-safe because it is interpolated into `DATABASE_URL`. Keep `.env.prod` out of Git and restrict its host permissions. Never share the output of an unfiltered `docker compose config`, which may contain secrets.
2. For the local test, retain the loopback binding and `http://localhost:8888`. Do not use this HTTP configuration on a public server. Use a fresh shell: exported environment variables may override `--env-file .env.prod`.
3. Build the local images; released installations should use approved versioned images, not these local tags.

```bash
docker build -t spop-backend:local ./backend
docker build -t spop-frontend:local ./frontend
docker compose --env-file .env.prod -f compose.prod.yml config --quiet
docker compose --env-file .env.prod -f compose.prod.yml up -d db keycloak
docker compose --env-file .env.prod -f compose.prod.yml run --rm keycloak-config-cli
docker compose --env-file .env.prod -f compose.prod.yml run --rm backend alembic upgrade head
docker compose --env-file .env.prod -f compose.prod.yml up -d
docker compose --env-file .env.prod -f compose.prod.yml ps
```

Use `http://localhost:8888/` and `http://localhost:8888/auth/admin/`. Select the `spop` realm, create a test user with valid profile details and credentials, assign one business role and the necessary `spop` permissions, and verify that the user can sign in. Permissions are not automatically attached to business roles prior to validation of the authorization matrix.

### Actual internet-facing deployment

Before a real deployment, replace the local public URL with the association's HTTPS origin (without a trailing slash), use a public DNS record pointing at the server, set the bind address and ports appropriate to the host (usually `0.0.0.0`, `80`, `443` for a directly exposed Caddy instance), and set `SPOP_ADMIN_CIDRS` to trusted, explicitly authorized source addresses or VPN ranges. Do not keep `private_ranges` for a public installation behind another proxy: Caddy's `remote_ip` evaluates the immediate peer. Enforce the administrator source restrictions at the actual network ingress and verify them from an untrusted client. Only the reverse proxy should be publicly reachable; do not publish database or Keycloak management ports.

Caddy can issue and renew certificates for a correctly configured public domain. Keycloak uses `start`, a fixed hostname and delegated TLS termination at the proxy. The frontend image does not embed an association-specific domain. The backend validates the public JWT issuer but accesses Keycloak through its private network URL.

Prior to going live, review the supported patched Keycloak version and a stable compatible config-cli release; the CLI image currently pinned for this local validation is a snapshot, not an approved production release. Review image versions/digests, HTTPS, admin access controls, restricted secret storage, operational monitoring, backup restoration and the authorization matrix with the responsible administrators. Use a permanent controlled administrative identity instead of relying on the temporary bootstrap administrator; see the credentials section below. The local container test is not a public HTTPS security validation.

## 2. Updating an existing realm

The initial JSON is a bootstrap configuration. Do not repeatedly import it over a customized association realm. Keep versioned, narrowly scoped update files (for example `infra/keycloak/migrations/001-add-permission.json`). The migration number is a naming convention only: config-cli does not maintain an Alembic-style migration ledger. Track applied update versions in the deployment/release procedure.

An illustrative incremental update:

```json
{
  "realm": "spop",
  "roles": {
    "client": {
      "spop": [
        { "name": "example_permission" }
      ]
    }
  }
}
```

The name is illustrative; do not include it in the real catalog unless the application needs it. A new permission must also be implemented in the backend and, where applicable, the frontend. A new `role:` business role must provide consistent `priority` and `default` attributes; exactly one business role must be marked default. Existing association-specific composite assignments must not be overwritten by routine catalog additions.

For the production-shaped Compose stack, after taking an appropriate backup for a real deployment, apply only the intended file:

```bash
docker compose --env-file .env.prod -f compose.prod.yml run --rm \
  -e IMPORT_FILES_LOCATIONS=file:/config/migrations/001-add-permission.json \
  keycloak-config-cli
```

In PowerShell, use the same command on one line (or use backticks for continuation). For development, omit `--env-file .env.prod -f compose.prod.yml`.

The CLI is configured with `no-delete` modes for relevant resources and user role/group merging. These modes do not prevent an explicitly provided entity from being updated or its composite configuration from changing. Do not declare unrelated users, clients, roles or composites in a migration. Treat deletions, renames, composite changes, scope changes and privilege changes as explicitly reviewed migrations. Validate them in a disposable environment matching production before applying them to a live association. Verify that existing users, existing permissions and local role-to-permission associations remain unchanged, and verify that SPop login and protected operations still work. An additive role update was validated locally with existing users and customized composites preserved; this does not prove every possible configuration update is non-destructive.

### Application image updates

Once versioned image publishing and a release bundle are available, associations will obtain the versioned Compose/configuration bundle and pull the explicitly selected release images without cloning the source repository. This delivery workflow is not yet implemented; the current local test builds images from the checkout. The release procedure should stop application traffic as needed, apply required targeted IAM updates, run Alembic from the new backend image, then start the matching application images. Do not use `down -v` to update an existing deployment. Review compatibility and rollback requirements for each release.

## 3. Credentials and rotation

The SPA is public and contains no client secret. The service-account client `spop_backend` uses `SPOP_BACKEND_CLIENT_SECRET`. The CLI uses administrative installation/update credentials, not the backend service-account credentials. Do not give the backend broad administrative privileges.

### Rotate the backend client secret

In a maintenance window, keep the Keycloak console reachable from an authorized administrator's connection:

1. Stop the backend with `docker compose --env-file .env.prod -f compose.prod.yml stop backend`.
2. In Keycloak, select realm `spop`, client `spop_backend`, Credentials, and regenerate its client secret.
3. Store the new value in the restricted `.env.prod` (or the deployment secret manager). Use a fresh shell to avoid stale exported values. Do not expose it in logs, the README or command-line arguments.
4. Recreate only the backend:

```bash
docker compose --env-file .env.prod -f compose.prod.yml up -d --no-deps --force-recreate backend
```

5. Confirm that a newly authenticated user can call `/api/users/me` and an authorized user can list the available application roles. Keep the environment reference for future targeted IAM updates consistent with the new secret. A full initial import is not the normal rotation procedure.

For development, update both the root secret used by config-cli and `KEYCLOAK_ADMIN_CLIENT_SECRET` in `backend/.env`, then restart the backend.

### Administrator and database credentials

Keycloak bootstrap variables initialize an administrator on an empty database; editing them does not rotate an existing user's password. Before using a real deployment, set up a permanent tightly controlled administrative identity and use the appropriate CLI login credentials in the protected environment; verify access before retiring the temporary bootstrap account. Rotate an administrative password in Keycloak first, update the CLI credentials and verify the next authorized operation. The currently bundled Compose uses the same administrator settings for first bootstrap and CLI login; a separate restricted deployment identity and its lifecycle should be reviewed before public operation.

PostgreSQL initialization environment variables also do not rotate existing database roles. Coordinate real database password rotation with the DB administrator, the actual role password and the application connection settings in a maintenance window. Never change only the env file and assume the database has been updated.

## 4. Backup and rollback (real deployment)

Before a potentially disruptive update, schedule maintenance, stop application writes and record the current release versions, environment reference and IAM migration list. Test restore procedures on a separate instance. Take a consistent logical backup of both databases, protected outside Git; Keycloak backups contain identity information and credentials. Example commands from the Compose project directory (restrict access to the destination and retain it according to your data-protection policy):

```bash
mkdir -p backups
# Verify backups/ is excluded from Git before writing sensitive exports.
docker compose --env-file .env.prod -f compose.prod.yml stop proxy backend
docker compose --env-file .env.prod -f compose.prod.yml exec -T db pg_dump -U spopuser -d spop_db -Fc -f /tmp/spop-before-update.dump
docker compose --env-file .env.prod -f compose.prod.yml exec -T keycloak_db pg_dump -U keycloak -d keycloak -Fc -f /tmp/keycloak-before-update.dump
docker compose --env-file .env.prod -f compose.prod.yml cp db:/tmp/spop-before-update.dump backups/spop-before-update.dump
docker compose --env-file .env.prod -f compose.prod.yml cp keycloak_db:/tmp/keycloak-before-update.dump backups/keycloak-before-update.dump
docker compose --env-file .env.prod -f compose.prod.yml exec -T db rm /tmp/spop-before-update.dump
docker compose --env-file .env.prod -f compose.prod.yml exec -T keycloak_db rm /tmp/keycloak-before-update.dump
```

Check that each command succeeds, verify the archive contents (e.g. `pg_restore --list` with a compatible PostgreSQL client), and store uniquely named, access-restricted backups in approved backup storage. Resume services after the approved maintenance operation.

For an additive IAM change that needs to be reversed, prefer a specifically reviewed inverse change for the new item after checking references and assignments. Reapplying an old JSON is not a guaranteed rollback under `no-delete`. Never delete an association's custom roles or user mappings blindly.

If a configuration or schema update cannot be safely reversed, use the verified pre-update backup and matching application/Keycloak image versions. Restoring a database is destructive and loses changes after the backup; obtain the operator's approval and check that the database, target environment, backup version and old image credentials are correct. Stop dependent services (`proxy`, `backend`, and `keycloak` for IAM restoration). Restore the relevant database into an empty database owned by the original DB role. For example, copy the verified Keycloak custom-format archive to `keycloak_db`, recreate the `keycloak` database from the `postgres` maintenance database, and execute `pg_restore --exit-on-error --single-transaction -U keycloak -d keycloak /tmp/keycloak-before-update.dump`. Apply the corresponding procedure to `spop_db` with `spopuser` if necessary. Test the restored stack before reopening traffic. Do not use `down -v` as a rollback mechanism. For database migrations, only use an Alembic downgrade when the particular downgrade is implemented, reviewed and tested as non-destructive; otherwise use the validated backup recovery procedure.

Credential rotation and real backup/restore procedures require separate operational validation before public production use.
