package com.worksync.dto;

import jakarta.validation.constraints.*;
import java.time.Instant;
import java.util.List;
import java.util.Map;

public final class WorkSyncDtos {
    private WorkSyncDtos() {}

    public record ApiResponse<T>(boolean success, String message, T data) {
        public static <T> ApiResponse<T> ok(String msg, T data) { return new ApiResponse<>(true, msg, data); }
        public static <T> ApiResponse<T> ok(T data) { return new ApiResponse<>(true, "OK", data); }
    }

    public record RegisterRequest(@NotBlank String fullName, @NotBlank @Email String email, @NotBlank @Size(min = 8) String password, String organizationName, String workspaceName) {}
    public record LoginRequest(@NotBlank @Email String email, @NotBlank String password) {}
    public record RefreshRequest(@NotBlank String refreshToken) {}

    public record WorkspaceMembershipDto(Long workspaceId, String workspaceName, String slug, String brandColor, String subscriptionPlan, String roleName) {}
    public record UserDto(Long id, String fullName, String email, boolean platformSuperAdmin, String department, String jobDesignation, String timezone, List<WorkspaceMembershipDto> workspaces) {}
    public record AuthResponse(String accessToken, String refreshToken, String sessionUid, UserDto user) {}

    public record WorkspaceCreateRequest(@NotBlank String name, String brandColor, String subscriptionPlan) {}
    public record InviteMemberRequest(@NotBlank @Email String email, @NotBlank String roleName) {}
    public record MemberRoleUpdateRequest(@NotBlank String roleName) {}

    public record ProjectCreateRequest(@NotBlank String projectKey, @NotBlank String name, String description, String priority, Instant deadlineAt) {}
    public record SprintCreateRequest(@NotNull Long projectId, @NotBlank String name, String goal, Integer plannedPoints, Instant startDate, Instant endDate) {}
    public record SprintStatusRequest(@NotBlank String status, String retrospectiveNotes) {}

    public record TaskCreateRequest(@NotNull Long projectId, Long sprintId, @NotBlank String title, String description, String priority, Integer storyPoints, Long assigneeUserId, Instant dueAt) {}
    public record TaskMoveRequest(@NotBlank String status, @NotNull Long expectedVersion) {}
    public record TaskCommentRequest(@NotBlank String body) {}
    public record ChecklistCreateRequest(@NotBlank String itemTitle) {}

    public record StandupSubmitRequest(Long projectId, String teamName, @NotBlank String completedYesterday, @NotBlank String workingToday, @NotBlank String blockers, String needsHelpFrom) {}
    public record StandupCommentRequest(@NotBlank String commentBody) {}

    public record MessageSendRequest(Long projectId, @NotBlank String channelName, @NotBlank String body) {}
    public record MessageEditRequest(@NotBlank String body) {}

    public record DecisionCreateRequest(Long projectId, @NotBlank String adrCode, @NotBlank String title, String category, @NotBlank String contextText, @NotBlank String selectedSolution, @NotBlank String alternativesConsidered, String outcomeNotes) {}
    public record CalendarEventCreateRequest(Long projectId, @NotBlank String title, @NotBlank String eventType, @NotNull Instant startsAtUtc, @NotNull Instant endsAtUtc) {}

    public record WorkspaceAnalyticsDto(Map<String, Object> kpis, List<Map<String, Object>> burndown, List<Map<String, Object>> velocity, List<Map<String, Object>> workload) {}
}
