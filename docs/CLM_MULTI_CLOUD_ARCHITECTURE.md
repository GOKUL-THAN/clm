# CLM Multi-Cloud Architecture

The platform uses provider-neutral account and discovery services with
AWS, Azure, and GCP adapters. Production connections should use:

- AWS cross-account IAM roles and external IDs.
- Azure service principals or managed identities with scoped permissions.
- GCP Workload Identity Federation where available.

Provider status must reflect credential verification and permission validation.
No adapter is production-ready until connection and operation tests pass.

## Customer onboarding

The admin portal provides provider-specific setup guidance:

- AWS: create a dedicated cross-account IAM role and use an External ID.
- Azure: create a Microsoft Entra app/service principal and select its subscription.
- GCP: create a dedicated service account and prefer Workload Identity Federation.

Cloud credentials are submitted through the create/rotate API, encrypted with
authenticated encryption, and never returned in list or get responses. Live
provider connectivity remains separate from credential structure validation.
