package com.worksync.entity;

import jakarta.persistence.*;
import java.time.Instant;

public final class AgileWorkEntities {
    private AgileWorkEntities() {}

    @Entity
    @Table(name = "projects")
    public static class ProjectEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "workspace_id", nullable = false)
        private Long workspaceId;
        @Column(name = "category_id")
        private Long categoryId;
        @Column(name = "project_key", nullable = false, length = 20)
        private String projectKey;
        @Column(nullable = false, length = 160)
        private String name;
        @Column(length = 1024)
        private String description;
        @Column(nullable = false, length = 30)
        private String priority = "MEDIUM";
        @Column(nullable = false, length = 30)
        private String status = "ACTIVE";
        @Column(name = "progress_percent", nullable = false)
        private Integer progressPercent = 0;
        @Column(name = "manager_user_id")
        private Long managerUserId;
        @Column(name = "deadline_at")
        private Instant deadlineAt;
        @Column(nullable = false)
        private Boolean archived = false;
        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getWorkspaceId() { return workspaceId; }
        public void setWorkspaceId(Long workspaceId) { this.workspaceId = workspaceId; }
        public Long getCategoryId() { return categoryId; }
        public void setCategoryId(Long categoryId) { this.categoryId = categoryId; }
        public String getProjectKey() { return projectKey; }
        public void setProjectKey(String projectKey) { this.projectKey = projectKey; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public String getPriority() { return priority; }
        public void setPriority(String priority) { this.priority = priority; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public Integer getProgressPercent() { return progressPercent; }
        public void setProgressPercent(Integer progressPercent) { this.progressPercent = progressPercent; }
        public Long getManagerUserId() { return managerUserId; }
        public void setManagerUserId(Long managerUserId) { this.managerUserId = managerUserId; }
        public Instant getDeadlineAt() { return deadlineAt; }
        public void setDeadlineAt(Instant deadlineAt) { this.deadlineAt = deadlineAt; }
        public Boolean getArchived() { return archived; }
        public void setArchived(Boolean archived) { this.archived = archived; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }

    @Entity
    @Table(name = "sprints")
    public static class SprintEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "workspace_id", nullable = false)
        private Long workspaceId;
        @Column(name = "project_id", nullable = false)
        private Long projectId;
        @Column(nullable = false, length = 120)
        private String name;
        @Column(length = 512)
        private String goal;
        @Column(nullable = false, length = 30)
        private String status = "ACTIVE";
        @Column(name = "planned_points", nullable = false)
        private Integer plannedPoints = 0;
        @Column(name = "completed_points", nullable = false)
        private Integer completedPoints = 0;
        @Column(name = "retrospective_notes", length = 1024)
        private String retrospectiveNotes;
        @Column(name = "start_date", nullable = false)
        private Instant startDate;
        @Column(name = "end_date", nullable = false)
        private Instant endDate;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getWorkspaceId() { return workspaceId; }
        public void setWorkspaceId(Long workspaceId) { this.workspaceId = workspaceId; }
        public Long getProjectId() { return projectId; }
        public void setProjectId(Long projectId) { this.projectId = projectId; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getGoal() { return goal; }
        public void setGoal(String goal) { this.goal = goal; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public Integer getPlannedPoints() { return plannedPoints; }
        public void setPlannedPoints(Integer plannedPoints) { this.plannedPoints = plannedPoints; }
        public Integer getCompletedPoints() { return completedPoints; }
        public void setCompletedPoints(Integer completedPoints) { this.completedPoints = completedPoints; }
        public String getRetrospectiveNotes() { return retrospectiveNotes; }
        public void setRetrospectiveNotes(String retrospectiveNotes) { this.retrospectiveNotes = retrospectiveNotes; }
        public Instant getStartDate() { return startDate; }
        public void setStartDate(Instant startDate) { this.startDate = startDate; }
        public Instant getEndDate() { return endDate; }
        public void setEndDate(Instant endDate) { this.endDate = endDate; }
    }

    @Entity
    @Table(name = "tasks")
    public static class TaskEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "workspace_id", nullable = false)
        private Long workspaceId;
        @Column(name = "project_id", nullable = false)
        private Long projectId;
        @Column(name = "sprint_id")
        private Long sprintId;
        @Column(nullable = false, length = 180)
        private String title;
        @Column(length = 1024)
        private String description;
        @Column(nullable = false, length = 30)
        private String status = "TO_DO";
        @Column(nullable = false, length = 30)
        private String priority = "MEDIUM";
        @Column(name = "story_points", nullable = false)
        private Integer storyPoints = 3;
        @Column(name = "due_at")
        private Instant dueAt;
        @Column(name = "assignee_user_id")
        private Long assigneeUserId;
        @Version
        @Column(nullable = false)
        private Long version = 0L;
        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();
        @Column(name = "updated_at", nullable = false)
        private Instant updatedAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getWorkspaceId() { return workspaceId; }
        public void setWorkspaceId(Long workspaceId) { this.workspaceId = workspaceId; }
        public Long getProjectId() { return projectId; }
        public void setProjectId(Long projectId) { this.projectId = projectId; }
        public Long getSprintId() { return sprintId; }
        public void setSprintId(Long sprintId) { this.sprintId = sprintId; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public String getPriority() { return priority; }
        public void setPriority(String priority) { this.priority = priority; }
        public Integer getStoryPoints() { return storyPoints; }
        public void setStoryPoints(Integer storyPoints) { this.storyPoints = storyPoints; }
        public Instant getDueAt() { return dueAt; }
        public void setDueAt(Instant dueAt) { this.dueAt = dueAt; }
        public Long getAssigneeUserId() { return assigneeUserId; }
        public void setAssigneeUserId(Long assigneeUserId) { this.assigneeUserId = assigneeUserId; }
        public Long getVersion() { return version; }
        public void setVersion(Long version) { this.version = version; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
        public Instant getUpdatedAt() { return updatedAt; }
        public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
    }

    @Entity
    @Table(name = "task_comments")
    public static class TaskCommentEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "workspace_id", nullable = false)
        private Long workspaceId;
        @Column(name = "task_id", nullable = false)
        private Long taskId;
        @Column(name = "author_user_id", nullable = false)
        private Long authorUserId;
        @Column(nullable = false, length = 1024)
        private String body;
        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getWorkspaceId() { return workspaceId; }
        public void setWorkspaceId(Long workspaceId) { this.workspaceId = workspaceId; }
        public Long getTaskId() { return taskId; }
        public void setTaskId(Long taskId) { this.taskId = taskId; }
        public Long getAuthorUserId() { return authorUserId; }
        public void setAuthorUserId(Long authorUserId) { this.authorUserId = authorUserId; }
        public String getBody() { return body; }
        public void setBody(String body) { this.body = body; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }

    @Entity
    @Table(name = "task_checklists")
    public static class TaskChecklistEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "task_id", nullable = false)
        private Long taskId;
        @Column(name = "item_title", nullable = false, length = 180)
        private String itemTitle;
        @Column(nullable = false)
        private Boolean completed = false;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getTaskId() { return taskId; }
        public void setTaskId(Long taskId) { this.taskId = taskId; }
        public String getItemTitle() { return itemTitle; }
        public void setItemTitle(String itemTitle) { this.itemTitle = itemTitle; }
        public Boolean getCompleted() { return completed; }
        public void setCompleted(Boolean completed) { this.completed = completed; }
    }

    @Entity
    @Table(name = "task_history")
    public static class TaskHistoryEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "workspace_id", nullable = false)
        private Long workspaceId;
        @Column(name = "task_id", nullable = false)
        private Long taskId;
        @Column(name = "actor_email", nullable = false, length = 160)
        private String actorEmail;
        @Column(name = "change_summary", nullable = false, length = 255)
        private String changeSummary;
        @Column(name = "changed_at", nullable = false)
        private Instant changedAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getWorkspaceId() { return workspaceId; }
        public void setWorkspaceId(Long workspaceId) { this.workspaceId = workspaceId; }
        public Long getTaskId() { return taskId; }
        public void setTaskId(Long taskId) { this.taskId = taskId; }
        public String getActorEmail() { return actorEmail; }
        public void setActorEmail(String actorEmail) { this.actorEmail = actorEmail; }
        public String getChangeSummary() { return changeSummary; }
        public void setChangeSummary(String changeSummary) { this.changeSummary = changeSummary; }
        public Instant getChangedAt() { return changedAt; }
        public void setChangedAt(Instant changedAt) { this.changedAt = changedAt; }
    }

    @Entity
    @Table(name = "standups")
    public static class StandupEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "workspace_id", nullable = false)
        private Long workspaceId;
        @Column(name = "project_id")
        private Long projectId;
        @Column(name = "standup_date", nullable = false, length = 20)
        private String standupDate;
        @Column(name = "team_name", nullable = false, length = 100)
        private String teamName = "Core Engineering";

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getWorkspaceId() { return workspaceId; }
        public void setWorkspaceId(Long workspaceId) { this.workspaceId = workspaceId; }
        public Long getProjectId() { return projectId; }
        public void setProjectId(Long projectId) { this.projectId = projectId; }
        public String getStandupDate() { return standupDate; }
        public void setStandupDate(String standupDate) { this.standupDate = standupDate; }
        public String getTeamName() { return teamName; }
        public void setTeamName(String teamName) { this.teamName = teamName; }
    }

    @Entity
    @Table(name = "standup_responses")
    public static class StandupResponseEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "workspace_id", nullable = false)
        private Long workspaceId;
        @Column(name = "standup_id", nullable = false)
        private Long standupId;
        @Column(name = "user_id", nullable = false)
        private Long userId;
        @Column(name = "completed_yesterday", nullable = false, length = 512)
        private String completedYesterday;
        @Column(name = "working_today", nullable = false, length = 512)
        private String workingToday;
        @Column(nullable = false, length = 512)
        private String blockers;
        @Column(name = "needs_help_from", length = 160)
        private String needsHelpFrom;
        @Column(name = "has_blocker", nullable = false)
        private Boolean hasBlocker = false;
        @Column(name = "reviewed_by_lead", nullable = false)
        private Boolean reviewedByLead = false;
        @Column(name = "submitted_at", nullable = false)
        private Instant submittedAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getWorkspaceId() { return workspaceId; }
        public void setWorkspaceId(Long workspaceId) { this.workspaceId = workspaceId; }
        public Long getStandupId() { return standupId; }
        public void setStandupId(Long standupId) { this.standupId = standupId; }
        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }
        public String getCompletedYesterday() { return completedYesterday; }
        public void setCompletedYesterday(String completedYesterday) { this.completedYesterday = completedYesterday; }
        public String getWorkingToday() { return workingToday; }
        public void setWorkingToday(String workingToday) { this.workingToday = workingToday; }
        public String getBlockers() { return blockers; }
        public void setBlockers(String blockers) { this.blockers = blockers; }
        public String getNeedsHelpFrom() { return needsHelpFrom; }
        public void setNeedsHelpFrom(String needsHelpFrom) { this.needsHelpFrom = needsHelpFrom; }
        public Boolean getHasBlocker() { return hasBlocker; }
        public void setHasBlocker(Boolean hasBlocker) { this.hasBlocker = hasBlocker; }
        public Boolean getReviewedByLead() { return reviewedByLead; }
        public void setReviewedByLead(Boolean reviewedByLead) { this.reviewedByLead = reviewedByLead; }
        public Instant getSubmittedAt() { return submittedAt; }
        public void setSubmittedAt(Instant submittedAt) { this.submittedAt = submittedAt; }
    }

    @Entity
    @Table(name = "standup_comments")
    public static class StandupCommentEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "workspace_id", nullable = false)
        private Long workspaceId;
        @Column(name = "response_id", nullable = false)
        private Long responseId;
        @Column(name = "author_user_id", nullable = false)
        private Long authorUserId;
        @Column(name = "comment_body", nullable = false, length = 512)
        private String commentBody;
        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getWorkspaceId() { return workspaceId; }
        public void setWorkspaceId(Long workspaceId) { this.workspaceId = workspaceId; }
        public Long getResponseId() { return responseId; }
        public void setResponseId(Long responseId) { this.responseId = responseId; }
        public Long getAuthorUserId() { return authorUserId; }
        public void setAuthorUserId(Long authorUserId) { this.authorUserId = authorUserId; }
        public String getCommentBody() { return commentBody; }
        public void setCommentBody(String commentBody) { this.commentBody = commentBody; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }
}
