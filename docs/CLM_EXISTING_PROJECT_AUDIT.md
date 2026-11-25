# CLM Existing Project Audit

## Executive summary

The repository contains a substantial enterprise implementation rather than a
greenfield prototype. The safest target is a modular implementation that
preserves the Go control plane and Node demo while replacing hardcoded or
mock-only behavior through verified services.

## Architecture

Existing:

- Node demo server and static portals.
- Go SaaS control plane.
- Go satellite gateway.
- Go vSatellite agent.
- PostgreSQL migration and repository layer.
- Docker, Kubernetes, Terraform, and observability assets.

Gaps:

- Demo and production APIs are not yet unified under one authoritative model.
- Some Node API responses remain seed-data or mock-only.
- Vercel API routing points at the demo bridge.
- Background-worker behavior varies between Node, Go, and SQL implementations.

## Frontend

Existing:

- Admin and gateway portals.
- Certificate, gateway, contract, risk, and audit navigation.
- Recent lifecycle-aware certificate routes.

Gaps:

- Some UI action handlers need backend/error-state verification.
- Role-specific navigation must be validated against backend authorization.
- Loading, confirmation, empty, and permission states need consistency.

## Backend

Existing:

- Gin REST routing.
- JWT and satellite authentication.
- Role middleware.
- Tenant context.
- Audit mutation middleware.
- Certificate, user, tenant, SSO, deploy, and cloud repositories.

Gaps:

- Every mutation must use tenant ownership and not route parameters alone.
- External provider adapters need honest capability and connectivity states.
- API key/service-account and deprecation APIs require deeper implementation.
- Background queues and dead-letter handling require production verification.

## Database

Existing:

- PostgreSQL migrations.
- Tenant repository patterns.
- RLS migration assets.
- Cross-tenant RLS tests.

Gaps:

- Verify every tenant-owned table receives RLS and application tenant scoping.
- Replace JSON demo state for production operations.
- Add migration rollback and restore evidence.

## Security

Existing:

- JWT middleware.
- Role middleware.
- Satellite credential authentication.
- Audit middleware and hash chaining assets.
- Secret encryption package.

Gaps:

- MFA enforcement must be tested end to end.
- CSRF strategy must be explicit for browser sessions.
- Private-key custody APIs must not expose key material.
- External provider credentials must use managed secret storage.
- Cross-tenant tests must run in every relevant repository and handler.

## Integrations

Existing provider modules exist for selected purchasing and SSO operations.
Provider support must not be advertised until connection, permission,
operation, error, and credential-rotation tests exist.

## Priority critical gaps

1. Enforce tenant ownership in every production API and repository.
2. Separate demo state from authoritative PostgreSQL state.
3. Implement real health/readiness and worker metrics.
4. Complete deployment acknowledgement and rollback evidence.
5. Complete external notification delivery and delivery failure tracking.
6. Implement payment signature verification and webhook idempotency.
7. Complete subscription entitlements and quota enforcement.
8. Add tenant-isolation end-to-end tests.
9. Add API and OpenAPI documentation.
10. Produce evidence-backed backup and restore records.

