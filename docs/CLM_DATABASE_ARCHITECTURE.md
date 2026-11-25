# CLM Database Architecture

## Data model domains

- Organizations and verification
- Tenants and subscriptions
- Users, roles, departments and teams
- Cloud accounts and connections
- Gateways, heartbeats and commands
- Deployment jobs and executions
- Certificates, ownership and history
- CA connectors and discovery sources
- Policies and policy versions
- Approvals and audit events
- Notifications and support tickets
- Usage events and entitlements
- SSO configurations and compliance evidence

## Isolation

Tenant-owned resources use tenant context in application code and PostgreSQL
tenant policies in supported repositories. Every cross-tenant test must verify
read and write denial.

## Transactions

Certificate state transitions, deployment acknowledgements, renewal jobs,
billing ledger writes, and entitlement changes must use bounded transactions and
idempotency keys. External provider calls must be outside the critical database
transaction and reconciled by recorded job events.
