# WORKSYNC Architecture

```mermaid
flowchart LR
  UI[React 18 TypeScript SPA :5191] -->|REST + Optimistic @Version| API[Spring Boot API :8103]
  UI <-->|STOMP JWT Auth /topic/workspace/wsId/...| WS[Spring WebSocket Broker]
  API --> GUARD[TenantGuardService + Per-Workspace RBAC]
  WS --> GUARD
  GUARD --> DB[(MySQL 8 / H2 39-Table Multi-Tenant Schema)]
```

- **Strict Multi-Tenant Isolation:** Every project, sprint, task, standup, message, ADR record, file, calendar event, notification, and activity record carries `workspace_id`. Both REST controllers and WebSocket STOMP `SUBSCRIBE` handlers enforce membership via `TenantGuardService`.
- **Optimistic Kanban Concurrency:** `tasks.version` (`@Version`) ensures concurrent Kanban drag-and-drop transitions fail cleanly with `409 Conflict`, letting the React board roll back its optimistic state cleanly.
