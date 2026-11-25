# CLM Security Architecture

The production security boundary consists of:

- Identity provider and JWT validation.
- Tenant and role authorization.
- Gateway mTLS and single-use bootstrap credentials.
- PostgreSQL RLS and tenant-scoped repositories.
- Encrypted secrets and protected key material.
- Mutation audit events.
- Rate limiting, validation, secure headers, and structured logging.

Private keys remain outside ordinary inventory APIs. High-risk actions require
approval and explicit authorization.
