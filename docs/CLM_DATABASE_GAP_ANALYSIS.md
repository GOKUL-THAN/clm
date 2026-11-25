# CLM Database Gap Analysis

## Existing database assets

- PostgreSQL migrations in the control-plane deployment.
- Separate internal PostgreSQL migration runner.
- Tenant, user, certificate, satellite, cloud account, approval, purchase,
  and audit repositories.
- RLS migration and tenant isolation tests.

## Required database work

1. Inventory every tenant-owned table and tenant key.
2. Confirm foreign keys for tenant, organization, user, certificate, gateway,
   deployment job, and audit relationships.
3. Confirm unique constraints for external provider identifiers and entitlements.
4. Add indexes for tenant/date/status queries.
5. Ensure transactional state transitions.
6. Define partitioning only for measured audit/usage volume.
7. Add backup, restore, migration, and failover evidence.
8. Add immutable audit event constraints and export integrity.

## Additive migration rule

Production schema changes must be additive and reversible where possible.
No migration may drop existing tables or reset production data without a
verified backup, explicit approval, and rollback plan.

