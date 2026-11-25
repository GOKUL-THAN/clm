# Phase 0 - Project Preservation and Inspection

Date: 2026-11-25

## Worktree checkpoint

- A reversible Git stash checkpoint was created before Phase 1 implementation.
- The working tree was restored immediately after the checkpoint operation.
- No existing files or database records were deleted.
- The current branch is `audit/phase0-ci-workflow`.
- Existing source changes remain untouched except for explicitly implemented fixes.

## Repository identity

The project is a hybrid Node.js and Go enterprise CLM repository.

| Component | Technology | Location |
|---|---|---|
| Local demo UI/API | Node.js | `dev-server.js`, `frontend/`, `backend/` |
| Enterprise Node server | Node.js | `server.js`, `registry.js`, `workflow-engine.js` |
| SaaS control plane | Go/Gin | `components/saas-control-plane` |
| Satellite gateway | Go | `components/satellite-gateway` |
| vSatellite | Go | `components/vsatellite` |
| Database | PostgreSQL | SQL migrations and Go repositories |
| Container stack | Docker Compose | `components/saas-control-plane/deploy` |
| Static/serverless output | Vercel | `frontend/public`, `api/index.js`, `vercel.json` |

## Existing strengths

- 400-feature catalog across 20 domains.
- Go tenant context and tenant-aware repository patterns.
- PostgreSQL RLS migration and cross-tenant tests.
- JWT, satellite, audit, logging, and role middleware.
- Tenant, user, SSO, cloud account, gateway, deploy, approval, and certificate services.
- Docker Compose, Kubernetes, Terraform, observability, and migration assets.
- Node demo portals and persistent JSON-backed demo state.
- Existing unit, integration, security, and workflow test suites.

## Preservation decisions

- Preserve existing APIs and additive routes.
- Preserve existing authentication and role definitions.
- Preserve the 400-domain catalog and Node UI navigation.
- Preserve Go as the production control-plane implementation.
- Use the Node server as a demo adapter until production APIs replace it.
- Do not claim external providers are connected without credentials and tests.

