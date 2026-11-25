# CLM Target Architecture

## Runtime planes

### Global control plane

- SaaS administration
- tenant and organization operations
- billing and entitlement
- identity and platform policy
- global monitoring

### Tenant management plane

- users and RBAC
- departments and teams
- tenant policy inheritance
- usage and quotas
- configuration and branding

### Certificate management plane

- inventory and discovery
- CA and PKI
- request, issuance, renewal, rotation, revocation
- deployment and verification

### Gateway plane

- outbound gateway transport
- mTLS/device identity
- heartbeat and command acknowledgement
- job leases and result evidence

### Infrastructure plane

- PostgreSQL
- Redis/queues
- object storage
- secrets/KMS
- observability

## Request flow

1. Authenticator validates user or gateway identity.
2. Authorization derives tenant and resource scope.
3. Handler validates input.
4. Service applies policy and state transition.
5. Repository executes tenant-scoped transaction.
6. Audit event records actor, tenant, action, resource and outcome.
7. Worker executes asynchronous provider/deployment jobs.
8. Result verification updates state and notifies users.
