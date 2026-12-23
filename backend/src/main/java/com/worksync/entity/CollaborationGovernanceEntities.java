package com.worksync.entity;

import jakarta.persistence.*;
import java.time.Instant;

public final class CollaborationGovernanceEntities {
    private CollaborationGovernanceEntities() {}

    @Entity
    @Table(name = "messages")
    public static class MessageEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "workspace_id", nullable = false)
        private Long workspaceId;
        @Column(name = "project_id")
        private Long projectId;
        @Column(name = "channel_name", nullable = false, length = 80)
        private String channelName = "general";
        @Column(name = "sender_user_id", nullable = false)
        private Long senderUserId;
        @Column(nullable = false, length = 1024)
        private String body;
        @Column(nullable = false)
        private Boolean edited = false;
        @Column(nullable = false)
        private Boolean deleted = false;
        @Column(name = "sent_at", nullable = false)
        private Instant sentAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getWorkspaceId() { return workspaceId; }
        public void setWorkspaceId(Long workspaceId) { this.workspaceId = workspaceId; }
        public Long getProjectId() { return projectId; }
        public void setProjectId(Long projectId) { this.projectId = projectId; }
        public String getChannelName() { return channelName; }
        public void setChannelName(String channelName) { this.channelName = channelName; }
        public Long getSenderUserId() { return senderUserId; }
        public void setSenderUserId(Long senderUserId) { this.senderUserId = senderUserId; }
        public String getBody() { return body; }
        public void setBody(String body) { this.body = body; }
        public Boolean getEdited() { return edited; }
        public void setEdited(Boolean edited) { this.edited = edited; }
        public Boolean getDeleted() { return deleted; }
        public void setDeleted(Boolean deleted) { this.deleted = deleted; }
        public Instant getSentAt() { return sentAt; }
        public void setSentAt(Instant sentAt) { this.sentAt = sentAt; }
    }

    @Entity
    @Table(name = "notifications")
    public static class NotificationEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "workspace_id", nullable = false)
        private Long workspaceId;
        @Column(name = "recipient_user_id", nullable = false)
        private Long recipientUserId;
        @Column(nullable = false, length = 50)
        private String type;
        @Column(nullable = false, length = 160)
        private String title;
        @Column(nullable = false, length = 512)
        private String message;
        @Column(name = "read_flag", nullable = false)
        private Boolean readFlag = false;
        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getWorkspaceId() { return workspaceId; }
        public void setWorkspaceId(Long workspaceId) { this.workspaceId = workspaceId; }
        public Long getRecipientUserId() { return recipientUserId; }
        public void setRecipientUserId(Long recipientUserId) { this.recipientUserId = recipientUserId; }
        public String getType() { return type; }
        public void setType(String type) { this.type = type; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
        public Boolean getReadFlag() { return readFlag; }
        public void setReadFlag(Boolean readFlag) { this.readFlag = readFlag; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }

    @Entity
    @Table(name = "decision_records")
    public static class DecisionRecordEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "workspace_id", nullable = false)
        private Long workspaceId;
        @Column(name = "project_id")
        private Long projectId;
        @Column(name = "adr_code", nullable = false, length = 30)
        private String adrCode;
        @Column(nullable = false, length = 180)
        private String title;
        @Column(nullable = false, length = 60)
        private String category = "ARCHITECTURE";
        @Column(nullable = false, length = 30)
        private String status = "ACCEPTED";
        @Column(name = "context_text", nullable = false, length = 1024)
        private String contextText;
        @Column(name = "selected_solution", nullable = false, length = 1024)
        private String selectedSolution;
        @Column(name = "alternatives_considered", nullable = false, length = 1024)
        private String alternativesConsidered;
        @Column(name = "outcome_notes", length = 512)
        private String outcomeNotes;
        @Column(name = "author_user_id", nullable = false)
        private Long authorUserId;
        @Column(name = "version_number", nullable = false)
        private Integer versionNumber = 1;
        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getWorkspaceId() { return workspaceId; }
        public void setWorkspaceId(Long workspaceId) { this.workspaceId = workspaceId; }
        public Long getProjectId() { return projectId; }
        public void setProjectId(Long projectId) { this.projectId = projectId; }
        public String getAdrCode() { return adrCode; }
        public void setAdrCode(String adrCode) { this.adrCode = adrCode; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public String getContextText() { return contextText; }
        public void setContextText(String contextText) { this.contextText = contextText; }
        public String getSelectedSolution() { return selectedSolution; }
        public void setSelectedSolution(String selectedSolution) { this.selectedSolution = selectedSolution; }
        public String getAlternativesConsidered() { return alternativesConsidered; }
        public void setAlternativesConsidered(String alternativesConsidered) { this.alternativesConsidered = alternativesConsidered; }
        public String getOutcomeNotes() { return outcomeNotes; }
        public void setOutcomeNotes(String outcomeNotes) { this.outcomeNotes = outcomeNotes; }
        public Long getAuthorUserId() { return authorUserId; }
        public void setAuthorUserId(Long authorUserId) { this.authorUserId = authorUserId; }
        public Integer getVersionNumber() { return versionNumber; }
        public void setVersionNumber(Integer versionNumber) { this.versionNumber = versionNumber; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }

    @Entity
    @Table(name = "decision_versions")
    public static class DecisionVersionEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "decision_id", nullable = false)
        private Long decisionId;
        @Column(name = "version_number", nullable = false)
        private Integer versionNumber;
        @Column(name = "change_summary", nullable = false, length = 255)
        private String changeSummary;
        @Column(name = "edited_by", nullable = false)
        private Long editedBy;
        @Column(name = "edited_at", nullable = false)
        private Instant editedAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getDecisionId() { return decisionId; }
        public void setDecisionId(Long decisionId) { this.decisionId = decisionId; }
        public Integer getVersionNumber() { return versionNumber; }
        public void setVersionNumber(Integer versionNumber) { this.versionNumber = versionNumber; }
        public String getChangeSummary() { return changeSummary; }
        public void setChangeSummary(String changeSummary) { this.changeSummary = changeSummary; }
        public Long getEditedBy() { return editedBy; }
        public void setEditedBy(Long editedBy) { this.editedBy = editedBy; }
        public Instant getEditedAt() { return editedAt; }
        public void setEditedAt(Instant editedAt) { this.editedAt = editedAt; }
    }

    @Entity
    @Table(name = "files")
    public static class FileEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "workspace_id", nullable = false)
        private Long workspaceId;
        @Column(name = "project_id")
        private Long projectId;
        @Column(name = "folder_name", nullable = false, length = 80)
        private String folderName = "Shared";
        @Column(name = "original_filename", nullable = false, length = 255)
        private String originalFilename;
        @Column(name = "content_type", nullable = false, length = 120)
        private String contentType;
        @Column(name = "size_bytes", nullable = false)
        private Long sizeBytes;
        @Column(name = "storage_key", nullable = false, length = 255)
        private String storageKey;
        @Column(name = "uploaded_by", nullable = false)
        private Long uploadedBy;
        @Column(name = "uploaded_at", nullable = false)
        private Instant uploadedAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getWorkspaceId() { return workspaceId; }
        public void setWorkspaceId(Long workspaceId) { this.workspaceId = workspaceId; }
        public Long getProjectId() { return projectId; }
        public void setProjectId(Long projectId) { this.projectId = projectId; }
        public String getFolderName() { return folderName; }
        public void setFolderName(String folderName) { this.folderName = folderName; }
        public String getOriginalFilename() { return originalFilename; }
        public void setOriginalFilename(String originalFilename) { this.originalFilename = originalFilename; }
        public String getContentType() { return contentType; }
        public void setContentType(String contentType) { this.contentType = contentType; }
        public Long getSizeBytes() { return sizeBytes; }
        public void setSizeBytes(Long sizeBytes) { this.sizeBytes = sizeBytes; }
        public String getStorageKey() { return storageKey; }
        public void setStorageKey(String storageKey) { this.storageKey = storageKey; }
        public Long getUploadedBy() { return uploadedBy; }
        public void setUploadedBy(Long uploadedBy) { this.uploadedBy = uploadedBy; }
        public Instant getUploadedAt() { return uploadedAt; }
        public void setUploadedAt(Instant uploadedAt) { this.uploadedAt = uploadedAt; }
    }

    @Entity
    @Table(name = "calendar_events")
    public static class CalendarEventEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "workspace_id", nullable = false)
        private Long workspaceId;
        @Column(name = "project_id")
        private Long projectId;
        @Column(nullable = false, length = 160)
        private String title;
        @Column(name = "event_type", nullable = false, length = 40)
        private String eventType;
        @Column(name = "starts_at_utc", nullable = false)
        private Instant startsAtUtc;
        @Column(name = "ends_at_utc", nullable = false)
        private Instant endsAtUtc;
        @Column(name = "organizer_email", nullable = false, length = 160)
        private String organizerEmail;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getWorkspaceId() { return workspaceId; }
        public void setWorkspaceId(Long workspaceId) { this.workspaceId = workspaceId; }
        public Long getProjectId() { return projectId; }
        public void setProjectId(Long projectId) { this.projectId = projectId; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getEventType() { return eventType; }
        public void setEventType(String eventType) { this.eventType = eventType; }
        public Instant getStartsAtUtc() { return startsAtUtc; }
        public void setStartsAtUtc(Instant startsAtUtc) { this.startsAtUtc = startsAtUtc; }
        public Instant getEndsAtUtc() { return endsAtUtc; }
        public void setEndsAtUtc(Instant endsAtUtc) { this.endsAtUtc = endsAtUtc; }
        public String getOrganizerEmail() { return organizerEmail; }
        public void setOrganizerEmail(String organizerEmail) { this.organizerEmail = organizerEmail; }
    }

    @Entity
    @Table(name = "activity_logs")
    public static class ActivityLogEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "workspace_id", nullable = false)
        private Long workspaceId;
        @Column(name = "project_id")
        private Long projectId;
        @Column(name = "actor_email", nullable = false, length = 160)
        private String actorEmail;
        @Column(name = "activity_type", nullable = false, length = 60)
        private String activityType;
        @Column(nullable = false, length = 512)
        private String summary;
        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getWorkspaceId() { return workspaceId; }
        public void setWorkspaceId(Long workspaceId) { this.workspaceId = workspaceId; }
        public Long getProjectId() { return projectId; }
        public void setProjectId(Long projectId) { this.projectId = projectId; }
        public String getActorEmail() { return actorEmail; }
        public void setActorEmail(String actorEmail) { this.actorEmail = actorEmail; }
        public String getActivityType() { return activityType; }
        public void setActivityType(String activityType) { this.activityType = activityType; }
        public String getSummary() { return summary; }
        public void setSummary(String summary) { this.summary = summary; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }

    @Entity
    @Table(name = "audit_logs")
    public static class AuditLogEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "workspace_id")
        private Long workspaceId;
        @Column(name = "actor_email", nullable = false, length = 160)
        private String actorEmail;
        @Column(name = "action_type", nullable = false, length = 80)
        private String actionType;
        @Column(nullable = false, length = 512)
        private String details;
        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getWorkspaceId() { return workspaceId; }
        public void setWorkspaceId(Long workspaceId) { this.workspaceId = workspaceId; }
        public String getActorEmail() { return actorEmail; }
        public void setActorEmail(String actorEmail) { this.actorEmail = actorEmail; }
        public String getActionType() { return actionType; }
        public void setActionType(String actionType) { this.actionType = actionType; }
        public String getDetails() { return details; }
        public void setDetails(String details) { this.details = details; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }
}
