package com.worksync.controller;

import com.worksync.dto.WorkSyncDtos.*;
import com.worksync.entity.AgileWorkEntities.*;
import com.worksync.entity.CoreTenantEntities.WorkspaceInvitationEntity;
import com.worksync.service.AuthAndWorkspaceService;
import com.worksync.service.ProjectSprintKanbanService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
public class WorkSyncController {
    private final AuthAndWorkspaceService authWorkspaceService;
    private final ProjectSprintKanbanService agileService;

    public WorkSyncController(AuthAndWorkspaceService authWorkspaceService, ProjectSprintKanbanService agileService) {
        this.authWorkspaceService = authWorkspaceService;
        this.agileService = agileService;
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of("success", true, "status", "UP", "service", "WORKSYNC Multi-Tenant Collaboration API");
    }

    @PostMapping("/auth/register")
    public ResponseEntity<ApiResponse<AuthResponse>> register(@Valid @RequestBody RegisterRequest req, HttpServletRequest http) {
        return ResponseEntity.status(201).body(ApiResponse.ok("Registered", authWorkspaceService.register(req, http.getRemoteAddr(), http.getHeader("User-Agent"))));
    }

    @PostMapping("/auth/login")
    public ApiResponse<AuthResponse> login(@Valid @RequestBody LoginRequest req, HttpServletRequest http) {
        return ApiResponse.ok("Authenticated", authWorkspaceService.login(req, http.getRemoteAddr(), http.getHeader("User-Agent")));
    }

    @PostMapping("/auth/refresh")
    public ApiResponse<AuthResponse> refresh(@Valid @RequestBody RefreshRequest req) {
        return ApiResponse.ok("Token rotated", authWorkspaceService.refresh(req));
    }

    @GetMapping("/auth/me")
    public ApiResponse<UserDto> me(Authentication auth) {
        return ApiResponse.ok(authWorkspaceService.getProfile(auth.getName()));
    }

    // Multi-tenant Workspaces & Members
    @PostMapping("/workspaces")
    public ResponseEntity<ApiResponse<WorkspaceMembershipDto>> createWorkspace(Authentication auth, @Valid @RequestBody WorkspaceCreateRequest req) {
        return ResponseEntity.status(201).body(ApiResponse.ok("Workspace created", authWorkspaceService.createWorkspace(auth.getName(), req)));
    }

    @GetMapping("/workspaces/{wsId}/members")
    public ApiResponse<List<Map<String, Object>>> listMembers(Authentication auth, @PathVariable Long wsId) {
        return ApiResponse.ok(authWorkspaceService.listMembers(auth.getName(), wsId));
    }

    @PatchMapping("/workspaces/{wsId}/members/{memberId}/role")
    public ApiResponse<Map<String, Object>> updateMemberRole(Authentication auth, @PathVariable Long wsId, @PathVariable Long memberId,
                                                             @Valid @RequestBody MemberRoleUpdateRequest req) {
        return ApiResponse.ok("Member role updated", authWorkspaceService.updateMemberRole(auth.getName(), wsId, memberId, req));
    }

    @GetMapping("/workspaces/{wsId}/invitations")
    public ApiResponse<List<WorkspaceInvitationEntity>> listInvites(Authentication auth, @PathVariable Long wsId) {
        return ApiResponse.ok(authWorkspaceService.listInvites(auth.getName(), wsId));
    }

    @PostMapping("/workspaces/{wsId}/invitations")
    public ResponseEntity<ApiResponse<WorkspaceInvitationEntity>> invite(Authentication auth, @PathVariable Long wsId,
                                                                       @Valid @RequestBody InviteMemberRequest req) {
        return ResponseEntity.status(201).body(ApiResponse.ok("Invitation sent", authWorkspaceService.inviteMember(auth.getName(), wsId, req)));
    }

    @PostMapping("/workspaces/invitations/{token}/accept")
    public ApiResponse<WorkspaceMembershipDto> acceptInvite(Authentication auth, @PathVariable String token) {
        return ApiResponse.ok("Invitation accepted", authWorkspaceService.acceptInvite(auth.getName(), token));
    }

    // Projects, Sprints, Kanban & Analytics
    @GetMapping("/workspaces/{wsId}/projects")
    public ApiResponse<List<ProjectEntity>> listProjects(Authentication auth, @PathVariable Long wsId) {
        return ApiResponse.ok(agileService.listProjects(auth.getName(), wsId));
    }

    @PostMapping("/workspaces/{wsId}/projects")
    public ResponseEntity<ApiResponse<ProjectEntity>> createProject(Authentication auth, @PathVariable Long wsId,
                                                                    @Valid @RequestBody ProjectCreateRequest req) {
        return ResponseEntity.status(201).body(ApiResponse.ok("Project created", agileService.createProject(auth.getName(), wsId, req)));
    }

    @PostMapping("/workspaces/{wsId}/projects/{projectId}/archive")
    public ApiResponse<ProjectEntity> archiveProject(Authentication auth, @PathVariable Long wsId, @PathVariable Long projectId) {
        return ApiResponse.ok("Project archived", agileService.archiveProject(auth.getName(), wsId, projectId));
    }

    @GetMapping("/workspaces/{wsId}/sprints")
    public ApiResponse<List<SprintEntity>> listSprints(Authentication auth, @PathVariable Long wsId) {
        return ApiResponse.ok(agileService.listSprints(auth.getName(), wsId));
    }

    @PostMapping("/workspaces/{wsId}/sprints")
    public ResponseEntity<ApiResponse<SprintEntity>> createSprint(Authentication auth, @PathVariable Long wsId,
                                                                  @Valid @RequestBody SprintCreateRequest req) {
        return ResponseEntity.status(201).body(ApiResponse.ok("Sprint created", agileService.createSprint(auth.getName(), wsId, req)));
    }

    @PatchMapping("/workspaces/{wsId}/sprints/{sprintId}/status")
    public ApiResponse<SprintEntity> updateSprintStatus(Authentication auth, @PathVariable Long wsId, @PathVariable Long sprintId,
                                                        @Valid @RequestBody SprintStatusRequest req) {
        return ApiResponse.ok("Sprint updated", agileService.updateSprintStatus(auth.getName(), wsId, sprintId, req));
    }

    @GetMapping("/workspaces/{wsId}/tasks")
    public ApiResponse<List<TaskEntity>> listTasks(Authentication auth, @PathVariable Long wsId,
                                                   @RequestParam(required = false) Long projectId,
                                                   @RequestParam(required = false) String q) {
        return ApiResponse.ok(agileService.listTasks(auth.getName(), wsId, projectId, q));
    }

    @PostMapping("/workspaces/{wsId}/tasks")
    public ResponseEntity<ApiResponse<TaskEntity>> createTask(Authentication auth, @PathVariable Long wsId,
                                                              @Valid @RequestBody TaskCreateRequest req) {
        return ResponseEntity.status(201).body(ApiResponse.ok("Task created", agileService.createTask(auth.getName(), wsId, req)));
    }

    @PatchMapping("/workspaces/{wsId}/tasks/{taskId}/move")
    public ApiResponse<TaskEntity> moveTask(Authentication auth, @PathVariable Long wsId, @PathVariable Long taskId,
                                            @Valid @RequestBody TaskMoveRequest req) {
        return ApiResponse.ok("Task moved", agileService.moveTask(auth.getName(), wsId, taskId, req));
    }

    @GetMapping("/workspaces/{wsId}/tasks/{taskId}/comments")
    public ApiResponse<List<TaskCommentEntity>> listTaskComments(Authentication auth, @PathVariable Long wsId, @PathVariable Long taskId) {
        return ApiResponse.ok(agileService.listComments(auth.getName(), wsId, taskId));
    }

    @PostMapping("/workspaces/{wsId}/tasks/{taskId}/comments")
    public ResponseEntity<ApiResponse<TaskCommentEntity>> addTaskComment(Authentication auth, @PathVariable Long wsId, @PathVariable Long taskId,
                                                                         @Valid @RequestBody TaskCommentRequest req) {
        return ResponseEntity.status(201).body(ApiResponse.ok("Comment posted", agileService.addComment(auth.getName(), wsId, taskId, req)));
    }

    @GetMapping("/workspaces/{wsId}/tasks/{taskId}/checklists")
    public ApiResponse<List<TaskChecklistEntity>> listChecklists(Authentication auth, @PathVariable Long wsId, @PathVariable Long taskId) {
        return ApiResponse.ok(agileService.listChecklists(auth.getName(), wsId, taskId));
    }

    @PostMapping("/workspaces/{wsId}/tasks/{taskId}/checklists")
    public ResponseEntity<ApiResponse<TaskChecklistEntity>> addChecklist(Authentication auth, @PathVariable Long wsId, @PathVariable Long taskId,
                                                                         @Valid @RequestBody ChecklistCreateRequest req) {
        return ResponseEntity.status(201).body(ApiResponse.ok("Checklist item added", agileService.addChecklist(auth.getName(), wsId, taskId, req)));
    }

    @GetMapping("/workspaces/{wsId}/tasks/{taskId}/history")
    public ApiResponse<List<TaskHistoryEntity>> taskHistory(Authentication auth, @PathVariable Long wsId, @PathVariable Long taskId) {
        return ApiResponse.ok(agileService.getTaskHistory(auth.getName(), wsId, taskId));
    }

    @GetMapping("/workspaces/{wsId}/analytics")
    public ApiResponse<WorkspaceAnalyticsDto> analytics(Authentication auth, @PathVariable Long wsId) {
        return ApiResponse.ok(agileService.getAnalytics(auth.getName(), wsId));
    }
}
