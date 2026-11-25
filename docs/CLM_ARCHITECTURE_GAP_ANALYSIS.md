# CLM Architecture Gap Analysis

## Target architectural model

Use a modular monolith for the SaaS control plane with bounded modules:

1. Tenant and organization
2. Identity and RBAC
3. Subscription and billing
4. Certificate lifecycle
5. CA and PKI
6. Discovery
7. Cloud accounts
8. Gateway fleet
9. Deployment jobs
10. Policy and approval
11. Notifications
12. Audit and compliance
13. Usage and analytics
14. Support

## Current-to-target differences

| Concern | Current | Target action |
|---|---|---|
| Demo backend | Node JSON/mock state | Preserve only as demo adapter |
| Production backend | Go/Gin/PostgreSQL | Make authoritative |
| Authentication | JWT and provider code | Verify MFA, SSO, sessions and revocation |
| Tenant isolation | Context/RLS support | Test every tenant-owned operation |
| Gateway | Outbound-authenticated Go service | Complete fleet/job/heartbeat state machines |
| Certificate inventory | Node and Go models | Unify through PostgreSQL repositories |
| Deployment | Job routes and services | Add evidence, lease, dedupe and rollback |
| External CA/DNS | Partially modeled/adapters | Adapter capability and credential tests |
| Billing | UI/model assets | Provider verification and idempotent ledger |
| Monitoring | Prometheus/Grafana assets | Real readiness and metrics |

## Independently deployable boundaries

Keep the initial Go control plane modular. A separate gateway and vSatellite
remain independently deployable where security and network boundaries justify
it. Split queues or worker services only after load and tenancy evidence
requires independent scaling.

