package com.worksync.controller;

import com.worksync.dto.WorkSyncDtos.*;
import com.worksync.entity.AgileWorkEntities.StandupCommentEntity;
import com.worksync.entity.AgileWorkEntities.StandupResponseEntity;
import com.worksync.entity.CollaborationGovernanceEntities.*;
import com.worksync.entity.CoreTenantEntities.OrganizationEntity;
import com.worksync.service.AuthAndWorkspaceService;
import com.worksync.service.CollaborationService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
public class WorkSyncCollabController {
    private final CollaborationService collabService;
    private final AuthAndWorkspaceService authWorkspaceService;

    public WorkSyncCollabController(CollaborationService collabService, AuthAndWorkspaceService authWorkspaceService) {
        this.collabService = collabService;
        this.authWorkspaceService = authWorkspaceService;
    }

    // Async Daily Standups
    @GetMapping("/workspaces/{wsId}/standups")
    public ApiResponse<List<Map<String, Object>>> listStandups(Authentication auth, @PathVariable Long wsId) {
        return ApiResponse.ok(collabService.listStandups(auth.getName(), wsId));
    }

    @PostMapping("/workspaces/{wsId}/standups")
    public ResponseEntity<ApiResponse<StandupResponseEntity>> submitStandup(Authentication auth, @PathVariable Long wsId,
                                                                            @Valid @RequestBody StandupSubmitRequest req) {
        return ResponseEntity.status(201).body(ApiResponse.ok("Standup submitted", collabService.submitStandup(auth.getName(), wsId, req)));
    }

    @PostMapping("/workspaces/{wsId}/standups/{responseId}/review")
    public ResponseEntity<ApiResponse<StandupCommentEntity>> reviewStandup(Authentication auth, @PathVariable Long wsId,
                                                                           @PathVariable Long responseId,
                                                                           @Valid @RequestBody StandupCommentRequest req) {
        return ResponseEntity.status(201).body(ApiResponse.ok("Lead review posted", collabService.reviewStandup(auth.getName(), wsId, responseId, req)));
    }

    // Real-Time Chat Messages
    @GetMapping("/workspaces/{wsId}/messages")
    public ApiResponse<List<Map<String, Object>>> listMessages(Authentication auth, @PathVariable Long wsId,
                                                               @RequestParam(defaultValue = "general") String channel) {
        return ApiResponse.ok(collabService.listMessages(auth.getName(), wsId, channel));
    }

    @PostMapping("/workspaces/{wsId}/messages")
    public ResponseEntity<ApiResponse<Map<String, Object>>> sendMessage(Authentication auth, @PathVariable Long wsId,
                                                                        @Valid @RequestBody MessageSendRequest req) {
        return ResponseEntity.status(201).body(ApiResponse.ok("Message sent", collabService.sendMessage(auth.getName(), wsId, req)));
    }

    @DeleteMapping("/workspaces/{wsId}/messages/{messageId}")
    public ApiResponse<String> deleteMessage(Authentication auth, @PathVariable Long wsId, @PathVariable Long messageId) {
        collabService.deleteMessage(auth.getName(), wsId, messageId);
        return ApiResponse.ok("Message deleted", "DELETED");
    }

    // ADR Decision Log
    @GetMapping("/workspaces/{wsId}/decisions")
    public ApiResponse<List<DecisionRecordEntity>> listDecisions(Authentication auth, @PathVariable Long wsId) {
        return ApiResponse.ok(collabService.listDecisions(auth.getName(), wsId));
    }

    @PostMapping("/workspaces/{wsId}/decisions")
    public ResponseEntity<ApiResponse<DecisionRecordEntity>> createDecision(Authentication auth, @PathVariable Long wsId,
                                                                            @Valid @RequestBody DecisionCreateRequest req) {
        return ResponseEntity.status(201).body(ApiResponse.ok("ADR published", collabService.createDecision(auth.getName(), wsId, req)));
    }

    // Validated File Uploads
    @GetMapping("/workspaces/{wsId}/files")
    public ApiResponse<List<FileEntity>> listFiles(Authentication auth, @PathVariable Long wsId) {
        return ApiResponse.ok(collabService.listFiles(auth.getName(), wsId));
    }

    @PostMapping("/workspaces/{wsId}/files")
    public ResponseEntity<ApiResponse<FileEntity>> uploadFile(Authentication auth, @PathVariable Long wsId,
                                                              @RequestParam(required = false) Long projectId,
                                                              @RequestPart("file") MultipartFile file) {
        return ResponseEntity.status(201).body(ApiResponse.ok("File uploaded", collabService.uploadFile(auth.getName(), wsId, projectId, file)));
    }

    // UTC Team Calendar
    @GetMapping("/workspaces/{wsId}/calendar")
    public ApiResponse<List<CalendarEventEntity>> listCalendar(Authentication auth, @PathVariable Long wsId) {
        return ApiResponse.ok(collabService.listCalendar(auth.getName(), wsId));
    }

    @PostMapping("/workspaces/{wsId}/calendar")
    public ResponseEntity<ApiResponse<CalendarEventEntity>> createCalendarEvent(Authentication auth, @PathVariable Long wsId,
                                                                              @Valid @RequestBody CalendarEventCreateRequest req) {
        return ResponseEntity.status(201).body(ApiResponse.ok("Event scheduled", collabService.createCalendarEvent(auth.getName(), wsId, req)));
    }

    // Notifications & Activity Feed
    @GetMapping("/workspaces/{wsId}/notifications")
    public ApiResponse<List<NotificationEntity>> listNotifications(Authentication auth, @PathVariable Long wsId) {
        return ApiResponse.ok(collabService.listNotifications(auth.getName(), wsId));
    }

    @PostMapping("/workspaces/{wsId}/notifications/read-all")
    public ApiResponse<String> markAllRead(Authentication auth, @PathVariable Long wsId) {
        collabService.markAllRead(auth.getName(), wsId);
        return ApiResponse.ok("Notifications marked read", "READ");
    }

    @GetMapping("/workspaces/{wsId}/activity")
    public ApiResponse<List<ActivityLogEntity>> activity(Authentication auth, @PathVariable Long wsId) {
        return ApiResponse.ok(collabService.listActivity(auth.getName(), wsId));
    }

    // Super Admin Platform Governance
    @GetMapping("/admin/organizations")
    public ApiResponse<List<OrganizationEntity>> orgs(Authentication auth) {
        return ApiResponse.ok(authWorkspaceService.listOrganizations(auth.getName()));
    }

    @GetMapping("/admin/audit-logs")
    public ApiResponse<List<AuditLogEntity>> audits(Authentication auth) {
        return ApiResponse.ok(authWorkspaceService.listPlatformAudits(auth.getName()));
    }
}
