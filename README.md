# WORKSYNC — Enterprise Remote Work & Async Team Collaboration Platform

Multi-tenant remote collaboration & agile delivery SaaS built with **Java 17+ / Spring Boot 3.4**, **Spring WebSocket + STOMP**, **Spring Security + JWT**, **MySQL 8 / H2**, and **React 18 + TypeScript + Vite + Tailwind CSS + Material UI + Redux Toolkit + TanStack Query + Recharts + Framer Motion**.

## Ports & Endpoints
- **Frontend SPA (`5191`):** `http://localhost:5191`
- **Backend REST API (`8103`):** `http://localhost:8103/api/v1`
- **WebSocket / STOMP:** `ws://localhost:8103/ws-worksync`
- **Swagger / OpenAPI:** `http://localhost:8103/swagger-ui.html`
- **Database:** Embedded MySQL-mode H2 by default for local run; MySQL `8.0` via `--spring.profiles.active=mysql` or `deployment/docker-compose.yml` (`3313`).

## Seeded Multi-Tenant Role Accounts (Password: `WorkSync@1234`)
| Role | Email | Workspaces & Capabilities |
| :--- | :--- | :--- |
| `SUPER_ADMIN` | `superadmin@worksync.demo` | Organizations, platform policies, subscriptions & global analytics |
| `WORKSPACE_OWNER` | `owner@worksync.demo` | `Owner` of NovaCloud Engineering + `Viewer` of Apex FinTech Labs (multi-tenant switcher!) |
| `PROJECT_MANAGER` | `pm@worksync.demo` | Projects, sprints, burndown/velocity & Kanban delivery |
| `TEAM_LEAD` | `lead@worksync.demo` | Consolidated daily standup reviews, blocker triage & task supervision |
| `DEVELOPER` | `dev@worksync.demo` | NovaCloud Engineering member ONLY (strictly isolated from Apex FinTech Labs -> HTTP 403) |
| `VIEWER` | `viewer@worksync.demo` | Read-only workspace member (blocked from task/sprint mutations -> HTTP 403) |

## Quick Start
```bash
cd backend && mvn test && mvn spring-boot:run
cd frontend && npm install && npm test && npm run dev
```

## Docker Compose
```bash
docker compose -f deployment/docker-compose.yml up --build
```
