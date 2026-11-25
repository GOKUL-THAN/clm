# CLM Testing Strategy

## Test levels

1. Go unit tests for services and repositories.
2. Go handler and router tests.
3. PostgreSQL RLS and migration tests.
4. Node API smoke and workflow tests.
5. Tenant-isolation negative tests.
6. Browser E2E tests for role navigation and forms.
7. Security tests for authentication, authorization, SSRF, secret exposure,
   replay, and cross-tenant access.
8. Production smoke and restore tests.

## Minimum critical workflow tests

- User login and role denial.
- Tenant creation and cross-tenant read/write denial.
- Certificate registration and request readiness.
- Issuance separate from deployment.
- Renewal success and blocked renewal.
- Deployment acknowledgement and rollback.
- Gateway offline handling.
- Audit append and hash verification.
- Credential rotation and revocation.
- Subscription and webhook idempotency.
