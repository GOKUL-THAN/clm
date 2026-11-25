# CLM API Gap Analysis

## Existing API foundation

- Gin REST routes with versioned `/api/v1` groups.
- JWT and satellite authentication.
- Role middleware.
- Mutation audit middleware.
- Node demo API bridge for local/Vercel preview.

## Required API improvements

1. Generate and maintain OpenAPI documentation.
2. Add consistent validation and problem-detail error responses.
3. Apply tenant authorization in every tenant-owned route.
4. Add pagination, filtering, sorting, and stable IDs.
5. Add API key, OAuth client, service account, sandbox, and quota endpoints.
6. Protect provider webhooks by signature and replay controls.
7. Make external delivery asynchronous and retryable.
8. Provide version compatibility and deprecation metadata.
9. Add cross-tenant negative API tests.
10. Separate demo API behavior from PostgreSQL production behavior.

