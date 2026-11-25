# CLM Certificate Lifecycle

Lifecycle states include discovered/registered, needs configuration,
request pending, validation pending, issuing, issued, deployment pending,
deployment successful, active/healthy, renewal due/blocked, expired, revoked,
and retired.

Issuance and deployment are separate transitions. A deployment may not become
active until target acknowledgement and optional endpoint verification exist.
Renewal must preserve the previous certificate on failure.
