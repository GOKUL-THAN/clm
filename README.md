# Enterprise CLM Platform

Enterprise Certificate and Contract Lifecycle Management platform for certificate
inventory, issuance, renewal, deployment, gateway operations, contracts,
compliance, approvals, procurement, and enterprise reporting.

The repository contains:

- A Node.js local/demo application and API.
- Static React-free HTML portals.
- A Go SaaS control plane.
- A Go satellite gateway.
- A Go vSatellite agent.
- PostgreSQL migrations and Docker/Kubernetes deployment assets.
- The 400-feature CLM catalog organized across 20 domains.

This README distinguishes runnable demo capabilities from production components.
Do not advertise an integration or provider as generally available until it has
passed release acceptance testing.

---

## 1. Project structure

```text
CLM/
├── frontend/
│   ├── public/                         Public CLM website
│   └── portals/
│       ├── control-plane/              Admin portal HTML and app.js
│       └── gateway/                    Gateway portal HTML and app.js
├── backend/
│   ├── api/index.js                    Vercel API bridge
│   ├── data/clm_database.json          Demo persistence file
│   └── services/                       CLM domain and engine modules
├── components/
│   ├── saas-control-plane/             Go control-plane service
│   ├── satellite-gateway/              Go customer-side gateway
│   └── vsatellite/                     Go lightweight node agent
├── features/                           Contract feature implementation modules
├── domain-01...domain-20/              400-feature domain documentation
├── scripts/                            Setup, demo, verification and test scripts
├── data/clm_database.json              Seed/demo database copy
├── api/index.js                        Root Vercel API entry point
├── dev-server.js                       Node demo server and mock API
├── server.js                           Enterprise 400-feature Node server
├── registry.js                         Enterprise feature registry
├── workflow-engine.js                  Workflow and test engine
├── test-runner.js                      Enterprise feature test runner
├── deploy/                             Kubernetes and Terraform assets
├── compliance/                         Reports and evidence
├── docs/                               Architecture and security documentation
├── package.json
└── vercel.json
```

The two main Node entry points serve different purposes:

| Entry point | Purpose |
|---|---|
| `dev-server.js` | Local admin/gateway preview, demo APIs and persisted JSON state |
| `server.js` | Enterprise 400-domain server and workflow APIs |
| `components/saas-control-plane/cmd/clm-server` | Production-style Go control plane |
| `components/satellite-gateway/cmd/clm-satellite` | Customer-side gateway |
| `components/vsatellite/cmd/clm-vsatellite` | Lightweight host/container agent |

---

## 2. Requirements

### Required for Node demo

- Windows, Linux, or macOS
- Node.js 18 or later
- npm

### Required for Go components

- Go installed and available in `PATH`
- PostgreSQL for database-backed runs
- Redis for the container-based control-plane stack
- Docker and Docker Compose for the container workflow
- Bash or Git Bash for Make targets that execute shell scripts

### Optional

- Vercel CLI for serverless deployment
- Terraform for cloud infrastructure
- kubectl and access to a Kubernetes cluster
- Keycloak for external identity federation

---

## 3. Quick start: Node demo

From the project root:

```bash
npm install
npm start
```

Default routes:

| Interface | URL |
|---|---|
| Admin portal | `http://localhost:3000` |
| Gateway portal | `http://localhost:8080` |

The demo server uses mock authentication when configured for local preview.
The environment template is [`.env.example`](./.env.example).

Copy it before local configuration:

```bash
copy .env.example .env.local
```

Use PowerShell or an equivalent shell on Windows.

---

## 4. Demo credentials

The environment template contains local-only sample credentials. Never use
demo credentials in production.

| Role | Email | Password |
|---|---|---|
| Demo administrator | `admin@enterprise.internal` | `Demo@2024!` |
| Demo legal lead | `legal-lead@enterprise.internal` | `Demo@2024!` |
| Demo auditor | `auditor@enterprise.internal` | `Demo@2024!` |

For a production deployment, use an external identity provider and remove demo
authentication paths.

---

## 5. Demo setup and lifecycle

The setup scripts create or start the demo environment:

```bash
npm run demo:setup
npm run demo:start
npm run demo:health
npm run demo:test
npm run demo:stop
```

Reset demo state only when a clean seed is intentionally required:

```bash
npm run demo:reset
```

The Node demo uses JSON-backed/demo state through
[`backend/services/persistence-engine.js`](./backend/services/persistence-engine.js).
The persisted data file is [`backend/data/clm_database.json`](./backend/data/clm_database.json).

Sensitive credentials must never be placed in the database JSON, browser logs,
URLs, or source control.

---

## 6. Frontend structure

### Admin portal

Location:

- [`frontend/portals/control-plane/index.html`](./frontend/portals/control-plane/index.html)
- [`frontend/portals/control-plane/app.js`](./frontend/portals/control-plane/app.js)

Main areas include:

- Certificate inventory and lifecycle
- Discovery and CT logs
- PKI policies
- Certificate authorities
- Deployments and gateways
- Cloud accounts
- Approvals
- Audit history
- Contract lifecycle
- Risk and compliance
- Corporate governance
- Enterprise reporting

### Gateway portal

Location:

- [`frontend/portals/gateway/index.html`](./frontend/portals/gateway/index.html)
- [`frontend/portals/gateway/app.js`](./frontend/portals/gateway/app.js)

The gateway UI covers inventory, lifecycle, automation, authorities,
discovery, vSatellites, deployments, compliance, rotation, monitoring,
policies, users, templates, notifications, tracking, and audit.

### Public website

The public output and marketing UI are in [`frontend/public/`](./frontend/public).

---

## 7. Backend and API structure

The Node API is implemented in [`dev-server.js`](./dev-server.js).
Vercel routes it through [`api/index.js`](./api/index.js).

Core API groups include:

| Area | Main routes |
|---|---|
| Authentication | `/auth/*`, `/api/v1/auth/*` |
| Certificates | `/api/v1/certificates/*` |
| Inventory | `/api/v1/inventory/*` |
| Lifecycle | `/api/v1/lifecycle` |
| Policies | `/api/v1/policies/*` |
| CA providers/accounts | `/api/v1/ca/*` |
| DNS and credentials | `/api/v1/credentials/*` |
| Gateways/vSatellites | `/api/v1/vsatellites/*`, `/api/v1/satellites/*` |
| Deployments | `/api/v1/deploy/*`, `/api/v1/inventory/deployments/*` |
| Scheduler | `/api/v1/scheduler/*` |
| Alerts and audit | `/api/v1/alerts/*`, `/api/v1/audit/*` |
| Contracts | `/api/v1/contracts/*` |
| Procurement and legal operations | `/api/v1/*` enterprise routes |

Example direct API check:

```bash
curl http://localhost:3000/api/v1/certificates
curl http://localhost:3000/api/v1/lifecycle
curl http://localhost:3000/api/v1/satellites
```

PowerShell users can use `Invoke-RestMethod` or `curl.exe`.

---

## 8. Certificate lifecycle workflow

The implemented workflow follows these states:

1. Discovered or registered.
2. Needs configuration.
3. Request pending.
4. Validation pending.
5. Issuing.
6. Issued.
7. Deployment pending.
8. Deployment successful.
9. Active / healthy.
10. Renewal due or renewal blocked.
11. Expired, revoked, or retired.

### Discovery and inventory

The inventory may come from:

- Manual registration
- Certificate import
- Endpoint/TLS inspection
- Cloud or platform integration
- Gateway-assisted discovery

Every discovered record should retain its source and last-seen timestamp.
An endpoint scan does not prove that every certificate in an organization was
discovered.

### Certificate request

Before issuing a request, verify:

- CA account connectivity.
- Domain or organization validation prerequisites.
- An approved deployment target.
- Required approval policy state.

The readiness endpoint is:

```text
POST /api/v1/certificates/request/readiness
```

Example:

```json
{
  "ca_account_id": "ca-01",
  "validation_method": "DNS-01",
  "target_id": "tgt-01"
}
```

Issuance and deployment are separate results. Issued means the CA returned
certificate material. Active means a target acknowledged the deployment.

### Renewal

Renewal generates a replacement key/CSR according to policy, revalidates the
domain if required, deploys the replacement safely, and verifies the target.

The renewal route is:

```text
POST /api/v1/certificates/:id/renew
```

Renewal must remain bounded and idempotent. Gateway offline or target failure
must preserve the currently working certificate and expose a recovery action.

### Deployment

The deployment route is:

```text
POST /api/v1/certificates/:id/deploy
```

A deployment requires an acknowledgement from the target or integration.
Suggested request shape:

```json
{
  "targets": ["tgt-01"],
  "acknowledged": true
}
```

Do not mark a certificate active merely because issuance succeeded.

---

## 9. Gateways and deployment targets

Supported target categories are:

- NGINX and Apache
- IIS and Windows services
- AWS load balancer/certificate resources
- Azure Application Gateway/resources
- Google Cloud certificate resources
- Kubernetes secrets and ingress resources
- Linux/Windows servers
- Private data-centre targets

Actual support depends on the implemented adapter and its release tests.
Provider names in the UI or architecture are not proof of production readiness.

The customer-side gateway uses outbound communication to the control plane.
Enrollment should use a short-lived, single-use credential, after which the
gateway maintains authenticated communication and processes acknowledged jobs.

---

## 10. Tenant, identity and audit model

Tenant-scoped operations must isolate customer users and resources.
The platform separates:

- Platform administrator
- Tenant owner
- PKI/security administrator
- Infrastructure/DevOps operator
- Application/service owner
- Auditor/read-only user

Audit events should include:

- Actor
- Tenant
- Timestamp
- Action
- Resource identifier
- Correlation/job identifier
- Outcome

Credentials and private-key contents must not appear in audit logs.

The Node demo is an operational preview, not a substitute for production
authentication, database row-level security, and infrastructure hardening.

---

## 11. Go control plane

Build the SaaS control plane:

```bash
make build-server
```

Run it:

```bash
make run-server
```

Test it:

```bash
make build-server
make test
```

The control-plane implementation is in
[`components/saas-control-plane/`](./components/saas-control-plane).

It includes REST handlers, PostgreSQL repositories, identity integrations,
tenant context, approval, signature, risk, and contract services.

---

## 12. Go satellite gateway

Build the gateway:

```bash
make build-satellite
```

Run it:

```bash
make run-satellite
```

Gateway configuration examples are in
[`components/satellite-gateway/configs/`](./components/satellite-gateway/configs).

The gateway performs local discovery and deployment tasks. It should connect
outbound to the SaaS control plane and never expose inbound private-network
ports solely to receive control-plane commands.

---

## 13. Go vSatellite agent

Build the lightweight agent:

```bash
make build-vsatellite
```

Run it:

```bash
make run-vsatellite
```

Configuration and deployment assets are in
[`components/vsatellite/`](./components/vsatellite).

---

## 14. Docker Compose local stack

The container stack uses PostgreSQL, Redis, the Go control plane, and an optional
satellite gateway.

1. Create:

   ```bash
   components/saas-control-plane/deploy/.env
   ```

2. Set the required values documented in the compose file:

   - `POSTGRES_PASSWORD`
   - `CLM_APP_DB_PASSWORD`
   - `CLM_KEYCLOAK_DB_PASSWORD`
   - `JWT_SECRET`
   - `CLM_CLOUD_ACCOUNT_MASTER_KEY`

3. Start the stack:

   ```bash
   docker compose \
     -f components/saas-control-plane/deploy/docker-compose.yml \
     --env-file components/saas-control-plane/deploy/.env \
     up -d
   ```

4. Check status:

   ```bash
   docker compose \
     -f components/saas-control-plane/deploy/docker-compose.yml \
     ps
   ```

Satellite variables also require a provisioned satellite ID, token, TLS
certificate directory, and HTTPS control-plane endpoint.

Stop and remove containers:

```bash
docker compose \
  -f components/saas-control-plane/deploy/docker-compose.yml \
  down
```

Only remove the named volume if demo state should also be deleted.

---

## 15. Database setup

PostgreSQL migrations are in:

- [`components/saas-control-plane/deploy/migrations/`](./components/saas-control-plane/deploy/migrations)
- [`components/saas-control-plane/internal/store/postgres/migrations/`](./components/saas-control-plane/internal/store/postgres/migrations)

Apply migrations through the Make target:

```bash
make migrate
```

Use baseline migration mode only for a documented legacy database:

```bash
make migrate-baseline
```

The demo setup scripts can configure a local PostgreSQL-backed workflow.
Review `.env.example` for `CLM_DEMO_API`, database, and test-tool settings.

---

## 16. Testing

Run the primary Node verification suite:

```bash
npm test
```

Run individual suites:

```bash
npm run test:400
npm run test:corporate
npm run test:lifecycle
npm run test:workflows
npm run test:global
npm run test:v410
npm run test:400-impl
npm run test:platform
npm run demo:test
npm run enterprise:test
npm run enterprise:test:features
```

Run all Node suites:

```bash
npm run test:all
```

Run all Go component tests and builds:

```bash
make test
make validate
make build-all
```

For targeted component testing:

```bash
make build-server
make build-satellite
make build-vsatellite
```

A passing smoke suite does not by itself establish CA, DNS, deployment,
gateway, marketplace, or compliance release readiness.

---

## 17. 400-feature domain catalog

The enterprise catalog is organized into 20 domains:

1. Core contract repository
2. Specialized agreements
3. Legal operations and financial terms
4. Document intelligence and infrastructure
5. Advanced enterprise CLM capabilities
6. Contract intake and request management
7. Advanced contract authoring
8. Advanced negotiation management
9. Advanced legal operations
10. Corporate procurement management
11. Financial and commercial management
12. Obligation and performance management
13. Risk and compliance
14. Contract intelligence and AI
15. Governance and enterprise administration
16. Digital signature and certificate management
17. Repository and document intelligence
18. Enterprise integration and automation
19. Enterprise reporting
20. Security and technical administration

Feature documentation is in:

- [`domain-01-core-contract-repository/`](./domain-01-core-contract-repository)
- Through [`domain-20-section-o-enterprise-security-technical-administration/`](./domain-20-section-o-enterprise-security-technical-administration)

The executable feature registry is [`features/registry.js`](./features/registry.js).

---

## 18. Workflow engine

The CLI workflow engine is [`scripts/workflow-engine.js`](./scripts/workflow-engine.js).

Examples:

```bash
npm run workflow:feature
npm run workflow:bugfix
npm run workflow:spec
npm run workflow:plan
```

The enterprise workflow engine is [`workflow-engine.js`](./workflow-engine.js).

---

## 19. Deployment

### Vercel

The static output and API rewrites are defined in [`vercel.json`](./vercel.json).

The local Vercel output directory is `frontend/public`.
API routes are sent to [`api/index.js`](./api/index.js).

Before deployment:

1. Use environment variables rather than `.env.local`.
2. Configure persistent storage if the API requires it.
3. Configure authentication and tenant isolation.
4. Protect secrets and prevent browser exposure.
5. Verify the deployed API routes and CORS policy.

### Kubernetes

Kubernetes assets are in [`deploy/k8s/`](./deploy/k8s).

Review network policies, service accounts, workloads, observability assets,
resource limits, and secrets before production use.

### Terraform

Cloud templates are in [`deploy/terraform/`](./deploy/terraform).

They cover infrastructure under `aws`, `azure`, and `gcp` directories.
Provide environment-specific variables and credentials outside source control.

---

## 20. Security and compliance

Required production controls include:

- Tenant-scoped authorization
- MFA for privileged roles
- Least-privilege RBAC
- Modern TLS for browser and API traffic
- Mutual TLS for gateway identity
- Authenticated secret encryption at rest
- Secret masking and rotation
- Private-key custody controls
- Signed and replay-protected gateway commands
- Append-oriented audit records
- Row-level security
- Cross-tenant negative tests
- Dependency and vulnerability scanning
- Backup and restore testing
- Incident response runbooks
- Queue and scheduler idempotency

Compliance statements must be evidence-backed. CLM features alone do not certify
a customer or organization against ISO 27001, SOC 2, PCI DSS, HIPAA, GDPR,
NIST, or any other standard.

Only integrations and workflows that passed release acceptance testing should
be advertised as supported.

---

## 21. Production release checklist

Before external release, verify:

- Tenant creation and role isolation
- Marketplace entitlement validation
- CA connect/request/status/error/rotation paths
- DNS challenge, propagation, cleanup, and failure paths
- Certificate issuance, renewal, key rotation, and revocation
- Deployment success, acknowledgement, verification, and rollback
- Gateway enrollment, heartbeat, command integrity, and offline recovery
- Secret storage and no-logging rules
- Audit completeness and export behavior
- Backups and restore exercises
- Monitoring and alert routing
- Subscription limits and offboarding
- Provider and plan claims in marketplace material

---

## 22. Troubleshooting

### Port already in use

Change `SAAS_PORTAL_PORT` or `GATEWAY_PORTAL_PORT`, or stop the process already
using the port.

### Node demo loads but API requests fail

Confirm `npm start` is running and open:

```text
http://localhost:3000/api/v1/lifecycle
```

### Gateway UI does not reach the API

Confirm port 8080 is running and that the portal API base URL matches the local
server. Browser and server CORS settings must permit the requested origin.

### Docker database service does not start

Check:

- `.env` exists in the compose directory.
- Required passwords are set.
- The configured ports are free.
- Docker has enough allocated memory.

### Go build fails

Run the component validate target:

```bash
make validate
```

Confirm Go, Bash, and required command-line tools are on `PATH`.

### Demo state is stale

Rebuild the demo state with:

```bash
npm run demo:reset
npm run demo:start
```

---

## 23. Maintaining this project

Keep this README synchronized with:

- [`package.json`](./package.json)
- [`Makefile`](./Makefile)
- [`vercel.json`](./vercel.json)
- [`.env.example`](./.env.example)
- Frontend routes
- Backend API routes
- Go component commands
- Docker and Kubernetes manifests
- Test suite scripts
- 400-feature domain folders

Do not update documentation with provider support claims unless they have
corresponding implementation and test evidence.
