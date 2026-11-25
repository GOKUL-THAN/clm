# CLM Production Deployment

Production deployment requires:

1. External identity provider configuration.
2. PostgreSQL migrations and RLS verification.
3. Redis/queue configuration.
4. Secrets loaded through an approved secret manager.
5. TLS and gateway mTLS configuration.
6. Provider credentials with least privilege.
7. Monitoring, alerting and backup configuration.
8. Deployment rollback and restore evidence.
9. A documented support and incident runbook.

The demo Node server must not be used as the authority for production tenant
data or external certificate operations.
