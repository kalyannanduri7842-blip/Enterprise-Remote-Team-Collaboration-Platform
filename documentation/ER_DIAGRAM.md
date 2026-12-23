# WORKSYNC Multi-Tenant Database ER Diagram (39 Tables)

```mermaid
erDiagram
  organizations ||--o{ workspaces : owns
  organizations ||--o{ subscriptions : subscribes
  users ||--o{ workspace_members : joins
  workspaces ||--o{ workspace_members : isolates
  workspaces ||--o{ projects : contains
  projects ||--o{ sprints : schedules
  projects ||--o{ tasks : tracks
  tasks ||--o{ task_comments : discusses
  workspaces ||--o{ standups : coordinates
  standups ||--o{ standup_responses : collects
  workspaces ||--o{ messages : streams
  workspaces ||--o{ decision_records : documents
  workspaces ||--o{ files : stores
  workspaces ||--o{ calendar_events : schedules
  workspaces ||--o{ notifications : notifies
```
