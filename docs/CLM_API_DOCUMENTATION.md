# CLM API Documentation

The API is currently available in two modes:

| Mode | Base | Implementation |
|---|---|---|
| Local demo | `http://localhost:3000/api/v1` | `dev-server.js` |
| Gateway portal | `http://localhost:8080/api/v1` | Gateway mock/development API |
| Go production control plane | Configured host | Gin REST router |

Health:

- `GET /health`
- `GET /api/v1/health`
- `GET /ready` — readiness is implementation-specific

External provider connections must expose `configured`, `connected`,
`permission_valid`, `last_success`, and `last_error` rather than a static
configured label.
