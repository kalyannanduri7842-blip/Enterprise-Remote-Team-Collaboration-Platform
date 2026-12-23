-- WORKSYNC Multi-Tenant Remote Collaboration Platform — 39 Normalized Tables

CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    platform_super_admin BOOLEAN NOT NULL DEFAULT FALSE,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    email_verified BOOLEAN NOT NULL DEFAULT TRUE,
    job_designation VARCHAR(120),
    department VARCHAR(100),
    skills VARCHAR(255),
    timezone VARCHAR(60) NOT NULL DEFAULT 'UTC',
    availability_status VARCHAR(40) NOT NULL DEFAULT 'ONLINE',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_ws_users_email ON users(email);

CREATE TABLE organizations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(140) NOT NULL,
    slug VARCHAR(100) NOT NULL UNIQUE,
    industry VARCHAR(80),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE workspaces (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    organization_id BIGINT NOT NULL,
    name VARCHAR(140) NOT NULL,
    slug VARCHAR(100) NOT NULL UNIQUE,
    brand_color VARCHAR(30) NOT NULL DEFAULT '#6366f1',
    subscription_plan VARCHAR(40) NOT NULL DEFAULT 'ENTERPRISE',
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_wsp_org FOREIGN KEY (organization_id) REFERENCES organizations(id)
);

CREATE TABLE roles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    description VARCHAR(255) NOT NULL
);

CREATE TABLE permissions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(100) NOT NULL UNIQUE,
    description VARCHAR(255) NOT NULL
);

CREATE TABLE workspace_members (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    workspace_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    role_name VARCHAR(50) NOT NULL,
    joined_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_wm_wsp FOREIGN KEY (workspace_id) REFERENCES workspaces(id),
    CONSTRAINT fk_wm_user FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT uq_wm_wsp_user UNIQUE (workspace_id, user_id)
);
CREATE INDEX idx_wm_user ON workspace_members(user_id);

CREATE TABLE member_roles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    workspace_member_id BIGINT NOT NULL,
    role_id BIGINT NOT NULL,
    CONSTRAINT fk_mr_wm FOREIGN KEY (workspace_member_id) REFERENCES workspace_members(id),
    CONSTRAINT fk_mr_role FOREIGN KEY (role_id) REFERENCES roles(id)
);

CREATE TABLE workspace_invitations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    workspace_id BIGINT NOT NULL,
    invited_email VARCHAR(160) NOT NULL,
    role_name VARCHAR(50) NOT NULL,
    invite_token VARCHAR(128) NOT NULL UNIQUE,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    invited_by BIGINT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_wi_wsp FOREIGN KEY (workspace_id) REFERENCES workspaces(id)
);

CREATE TABLE subscriptions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    organization_id BIGINT NOT NULL,
    plan_code VARCHAR(40) NOT NULL,
    seat_limit INT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    renews_at TIMESTAMP NOT NULL,
    CONSTRAINT fk_sub_org FOREIGN KEY (organization_id) REFERENCES organizations(id)
);

CREATE TABLE user_sessions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    session_uid VARCHAR(64) NOT NULL UNIQUE,
    user_id BIGINT NOT NULL,
    ip_address VARCHAR(64) NOT NULL,
    user_agent VARCHAR(255) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_us_user FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE refresh_tokens (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    token_hash VARCHAR(128) NOT NULL UNIQUE,
    family_id VARCHAR(64) NOT NULL,
    user_id BIGINT NOT NULL,
    session_id BIGINT NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    used_at TIMESTAMP NULL,
    revoked BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT fk_rt_user FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT fk_rt_sess FOREIGN KEY (session_id) REFERENCES user_sessions(id)
);

CREATE TABLE project_categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    workspace_id BIGINT NOT NULL,
    name VARCHAR(80) NOT NULL,
    CONSTRAINT fk_pc_wsp FOREIGN KEY (workspace_id) REFERENCES workspaces(id)
);

CREATE TABLE projects (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    workspace_id BIGINT NOT NULL,
    category_id BIGINT NULL,
    project_key VARCHAR(20) NOT NULL,
    name VARCHAR(160) NOT NULL,
    description VARCHAR(1024),
    priority VARCHAR(30) NOT NULL DEFAULT 'MEDIUM',
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    progress_percent INT NOT NULL DEFAULT 0,
    manager_user_id BIGINT NULL,
    deadline_at TIMESTAMP NULL,
    archived BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_proj_wsp FOREIGN KEY (workspace_id) REFERENCES workspaces(id)
);
CREATE INDEX idx_proj_wsp ON projects(workspace_id);

CREATE TABLE project_members (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    project_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    project_role VARCHAR(50) NOT NULL,
    CONSTRAINT fk_pm_proj FOREIGN KEY (project_id) REFERENCES projects(id),
    CONSTRAINT fk_pm_user FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE sprints (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    workspace_id BIGINT NOT NULL,
    project_id BIGINT NOT NULL,
    name VARCHAR(120) NOT NULL,
    goal VARCHAR(512),
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    planned_points INT NOT NULL DEFAULT 0,
    completed_points INT NOT NULL DEFAULT 0,
    retrospective_notes VARCHAR(1024),
    start_date TIMESTAMP NOT NULL,
    end_date TIMESTAMP NOT NULL,
    CONSTRAINT fk_spr_wsp FOREIGN KEY (workspace_id) REFERENCES workspaces(id),
    CONSTRAINT fk_spr_proj FOREIGN KEY (project_id) REFERENCES projects(id)
);

CREATE TABLE tasks (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    workspace_id BIGINT NOT NULL,
    project_id BIGINT NOT NULL,
    sprint_id BIGINT NULL,
    title VARCHAR(180) NOT NULL,
    description VARCHAR(1024),
    status VARCHAR(30) NOT NULL DEFAULT 'TO_DO',
    priority VARCHAR(30) NOT NULL DEFAULT 'MEDIUM',
    story_points INT NOT NULL DEFAULT 3,
    due_at TIMESTAMP NULL,
    assignee_user_id BIGINT NULL,
    version BIGINT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_task_wsp FOREIGN KEY (workspace_id) REFERENCES workspaces(id),
    CONSTRAINT fk_task_proj FOREIGN KEY (project_id) REFERENCES projects(id)
);
CREATE INDEX idx_tasks_wsp_proj ON tasks(workspace_id, project_id, status);

CREATE TABLE sprint_tasks (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    sprint_id BIGINT NOT NULL,
    task_id BIGINT NOT NULL,
    CONSTRAINT fk_st_spr FOREIGN KEY (sprint_id) REFERENCES sprints(id),
    CONSTRAINT fk_st_task FOREIGN KEY (task_id) REFERENCES tasks(id)
);

CREATE TABLE task_assignees (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    task_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    CONSTRAINT fk_ta_task FOREIGN KEY (task_id) REFERENCES tasks(id),
    CONSTRAINT fk_ta_user FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE task_labels (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    task_id BIGINT NOT NULL,
    label_name VARCHAR(50) NOT NULL,
    color_hex VARCHAR(20) NOT NULL DEFAULT '#6366f1',
    CONSTRAINT fk_tl_task FOREIGN KEY (task_id) REFERENCES tasks(id)
);

CREATE TABLE task_comments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    workspace_id BIGINT NOT NULL,
    task_id BIGINT NOT NULL,
    author_user_id BIGINT NOT NULL,
    body VARCHAR(1024) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_tc_task FOREIGN KEY (task_id) REFERENCES tasks(id)
);

CREATE TABLE task_attachments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    task_id BIGINT NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    storage_path VARCHAR(512) NOT NULL,
    CONSTRAINT fk_tatt_task FOREIGN KEY (task_id) REFERENCES tasks(id)
);

CREATE TABLE task_checklists (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    task_id BIGINT NOT NULL,
    item_title VARCHAR(180) NOT NULL,
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT fk_tcl_task FOREIGN KEY (task_id) REFERENCES tasks(id)
);

CREATE TABLE task_dependencies (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    task_id BIGINT NOT NULL,
    depends_on_task_id BIGINT NOT NULL,
    CONSTRAINT fk_td_task FOREIGN KEY (task_id) REFERENCES tasks(id)
);

CREATE TABLE task_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    workspace_id BIGINT NOT NULL,
    task_id BIGINT NOT NULL,
    actor_email VARCHAR(160) NOT NULL,
    change_summary VARCHAR(255) NOT NULL,
    changed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE standups (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    workspace_id BIGINT NOT NULL,
    project_id BIGINT NULL,
    standup_date VARCHAR(20) NOT NULL,
    team_name VARCHAR(100) NOT NULL DEFAULT 'Core Engineering',
    CONSTRAINT fk_stnd_wsp FOREIGN KEY (workspace_id) REFERENCES workspaces(id)
);

CREATE TABLE standup_responses (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    workspace_id BIGINT NOT NULL,
    standup_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    completed_yesterday VARCHAR(512) NOT NULL,
    working_today VARCHAR(512) NOT NULL,
    blockers VARCHAR(512) NOT NULL,
    needs_help_from VARCHAR(160),
    has_blocker BOOLEAN NOT NULL DEFAULT FALSE,
    reviewed_by_lead BOOLEAN NOT NULL DEFAULT FALSE,
    submitted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_sr_standup FOREIGN KEY (standup_id) REFERENCES standups(id),
    CONSTRAINT fk_sr_user FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE standup_comments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    workspace_id BIGINT NOT NULL,
    response_id BIGINT NOT NULL,
    author_user_id BIGINT NOT NULL,
    comment_body VARCHAR(512) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_sc_resp FOREIGN KEY (response_id) REFERENCES standup_responses(id)
);

CREATE TABLE messages (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    workspace_id BIGINT NOT NULL,
    project_id BIGINT NULL,
    channel_name VARCHAR(80) NOT NULL DEFAULT 'general',
    sender_user_id BIGINT NOT NULL,
    body VARCHAR(1024) NOT NULL,
    edited BOOLEAN NOT NULL DEFAULT FALSE,
    deleted BOOLEAN NOT NULL DEFAULT FALSE,
    sent_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_msg_wsp FOREIGN KEY (workspace_id) REFERENCES workspaces(id),
    CONSTRAINT fk_msg_user FOREIGN KEY (sender_user_id) REFERENCES users(id)
);
CREATE INDEX idx_msg_wsp_chan ON messages(workspace_id, channel_name);

CREATE TABLE message_reactions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    message_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    emoji VARCHAR(20) NOT NULL,
    CONSTRAINT fk_mreact_msg FOREIGN KEY (message_id) REFERENCES messages(id)
);

CREATE TABLE notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    workspace_id BIGINT NOT NULL,
    recipient_user_id BIGINT NOT NULL,
    type VARCHAR(50) NOT NULL,
    title VARCHAR(160) NOT NULL,
    message VARCHAR(512) NOT NULL,
    read_flag BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notif_wsp FOREIGN KEY (workspace_id) REFERENCES workspaces(id)
);

CREATE TABLE notification_preferences (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    in_app_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    mentions_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    standup_reminders BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT fk_np_user FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE decision_records (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    workspace_id BIGINT NOT NULL,
    project_id BIGINT NULL,
    adr_code VARCHAR(30) NOT NULL,
    title VARCHAR(180) NOT NULL,
    category VARCHAR(60) NOT NULL DEFAULT 'ARCHITECTURE',
    status VARCHAR(30) NOT NULL DEFAULT 'ACCEPTED',
    context_text VARCHAR(1024) NOT NULL,
    selected_solution VARCHAR(1024) NOT NULL,
    alternatives_considered VARCHAR(1024) NOT NULL,
    outcome_notes VARCHAR(512),
    author_user_id BIGINT NOT NULL,
    version_number INT NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_adr_wsp FOREIGN KEY (workspace_id) REFERENCES workspaces(id)
);

CREATE TABLE decision_versions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    decision_id BIGINT NOT NULL,
    version_number INT NOT NULL,
    change_summary VARCHAR(255) NOT NULL,
    edited_by BIGINT NOT NULL,
    edited_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_dv_dec FOREIGN KEY (decision_id) REFERENCES decision_records(id)
);

CREATE TABLE documents (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    workspace_id BIGINT NOT NULL,
    project_id BIGINT NULL,
    title VARCHAR(180) NOT NULL,
    folder_name VARCHAR(80) NOT NULL DEFAULT 'General',
    markdown_body VARCHAR(2048) NOT NULL,
    version_number INT NOT NULL DEFAULT 1,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_doc_wsp FOREIGN KEY (workspace_id) REFERENCES workspaces(id)
);

CREATE TABLE document_versions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    document_id BIGINT NOT NULL,
    version_number INT NOT NULL,
    snapshot_body VARCHAR(2048) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_docv_doc FOREIGN KEY (document_id) REFERENCES documents(id)
);

CREATE TABLE files (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    workspace_id BIGINT NOT NULL,
    project_id BIGINT NULL,
    folder_name VARCHAR(80) NOT NULL DEFAULT 'Shared',
    original_filename VARCHAR(255) NOT NULL,
    content_type VARCHAR(120) NOT NULL,
    size_bytes BIGINT NOT NULL,
    storage_key VARCHAR(255) NOT NULL,
    uploaded_by BIGINT NOT NULL,
    uploaded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_files_wsp FOREIGN KEY (workspace_id) REFERENCES workspaces(id)
);

CREATE TABLE calendar_events (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    workspace_id BIGINT NOT NULL,
    project_id BIGINT NULL,
    title VARCHAR(160) NOT NULL,
    event_type VARCHAR(40) NOT NULL,
    starts_at_utc TIMESTAMP NOT NULL,
    ends_at_utc TIMESTAMP NOT NULL,
    organizer_email VARCHAR(160) NOT NULL,
    CONSTRAINT fk_cal_wsp FOREIGN KEY (workspace_id) REFERENCES workspaces(id)
);

CREATE TABLE activity_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    workspace_id BIGINT NOT NULL,
    project_id BIGINT NULL,
    actor_email VARCHAR(160) NOT NULL,
    activity_type VARCHAR(60) NOT NULL,
    summary VARCHAR(512) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_act_wsp FOREIGN KEY (workspace_id) REFERENCES workspaces(id)
);

CREATE TABLE audit_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    workspace_id BIGINT NULL,
    actor_email VARCHAR(160) NOT NULL,
    action_type VARCHAR(80) NOT NULL,
    details VARCHAR(512) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
