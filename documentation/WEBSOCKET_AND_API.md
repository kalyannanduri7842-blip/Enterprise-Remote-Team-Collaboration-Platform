# WORKSYNC REST & WebSocket STOMP Guide

- **STOMP Endpoint:** `ws://localhost:8103/ws-worksync` (with SockJS fallback).
- **CONNECT Header:** `Authorization: Bearer <accessToken>` (validated in `WebSocketAndOpenApiConfig`).
- **Authorized Workspace Channels (Tenant-Gated on `SUBSCRIBE`):**
  - `/topic/workspace/{wsId}/tasks` — real-time Kanban card creation & status moves
  - `/topic/workspace/{wsId}/messages` — real-time team chat channel messages
  - `/topic/workspace/{wsId}/notifications` — real-time `@mention`, assignment & invite alerts
  - `/topic/workspace/{wsId}/activity` — workspace delivery timeline feed
