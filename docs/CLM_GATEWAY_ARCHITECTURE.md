# CLM Gateway Architecture

The gateway initiates outbound TLS/mTLS communication to the control plane.
Bootstrap uses a short-lived single-use credential. Subsequent commands are
bound to the gateway identity and acknowledged by command ID.

Deployment jobs require:

- unique job and execution IDs
- target and certificate state
- lease or distributed lock
- idempotency/deduplication
- timeout and retry policy
- acknowledgement
- deployment verification
- rollback evidence
