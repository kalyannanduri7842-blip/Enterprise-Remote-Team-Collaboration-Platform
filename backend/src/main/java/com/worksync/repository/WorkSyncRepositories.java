package com.worksync.repository;

import com.worksync.entity.AgileWorkEntities.*;
import com.worksync.entity.CollaborationGovernanceEntities.*;
import com.worksync.entity.CoreTenantEntities.*;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public final class WorkSyncRepositories {
    private WorkSyncRepositories() {}

    public interface UserRepository extends JpaRepository<UserEntity, Long> {
        Optional<UserEntity> findByEmailIgnoreCase(String email);
        boolean existsByEmailIgnoreCase(String email);
    }

    public interface OrganizationRepository extends JpaRepository<OrganizationEntity, Long> {}
    public interface WorkspaceRepository extends JpaRepository<WorkspaceEntity, Long> {}

    public interface WorkspaceMemberRepository extends JpaRepository<WorkspaceMemberEntity, Long> {
        Optional<WorkspaceMemberEntity> findByWorkspaceIdAndUserId(Long workspaceId, Long userId);
        List<WorkspaceMemberEntity> findByUserId(Long userId);
        List<WorkspaceMemberEntity> findByWorkspaceId(Long workspaceId);
    }

    public interface WorkspaceInvitationRepository extends JpaRepository<WorkspaceInvitationEntity, Long> {
        Optional<WorkspaceInvitationEntity> findByInviteToken(String inviteToken);
        List<WorkspaceInvitationEntity> findByWorkspaceIdOrderByCreatedAtDesc(Long workspaceId);
    }

    public interface SubscriptionRepository extends JpaRepository<SubscriptionEntity, Long> {}
    public interface UserSessionRepository extends JpaRepository<UserSessionEntity, Long> {
        Optional<UserSessionEntity> findBySessionUid(String sessionUid);
        List<UserSessionEntity> findByUserIdOrderByCreatedAtDesc(Long userId);
    }

    public interface RefreshTokenRepository extends JpaRepository<RefreshTokenEntity, Long> {
        Optional<RefreshTokenEntity> findByTokenHash(String tokenHash);
        List<RefreshTokenEntity> findByFamilyId(String familyId);
    }

    public interface ProjectRepository extends JpaRepository<ProjectEntity, Long> {
        List<ProjectEntity> findByWorkspaceIdOrderByCreatedAtDesc(Long workspaceId);
        Optional<ProjectEntity> findByIdAndWorkspaceId(Long id, Long workspaceId);
    }

    public interface SprintRepository extends JpaRepository<SprintEntity, Long> {
        List<SprintEntity> findByWorkspaceIdOrderByStartDateDesc(Long workspaceId);
        Optional<SprintEntity> findByIdAndWorkspaceId(Long id, Long workspaceId);
    }

    public interface TaskRepository extends JpaRepository<TaskEntity, Long> {
        List<TaskEntity> findByWorkspaceIdOrderByUpdatedAtDesc(Long workspaceId);
        List<TaskEntity> findByWorkspaceIdAndProjectIdOrderByUpdatedAtDesc(Long workspaceId, Long projectId);
        Optional<TaskEntity> findByIdAndWorkspaceId(Long id, Long workspaceId);
    }

    public interface TaskCommentRepository extends JpaRepository<TaskCommentEntity, Long> {
        List<TaskCommentEntity> findByWorkspaceIdAndTaskIdOrderByCreatedAtAsc(Long workspaceId, Long taskId);
    }

    public interface TaskChecklistRepository extends JpaRepository<TaskChecklistEntity, Long> {
        List<TaskChecklistEntity> findByTaskId(Long taskId);
    }

    public interface TaskHistoryRepository extends JpaRepository<TaskHistoryEntity, Long> {
        List<TaskHistoryEntity> findByWorkspaceIdAndTaskIdOrderByChangedAtDesc(Long workspaceId, Long taskId);
    }

    public interface StandupRepository extends JpaRepository<StandupEntity, Long> {
        Optional<StandupEntity> findFirstByWorkspaceIdAndStandupDateOrderByIdDesc(Long workspaceId, String date);
    }

    public interface StandupResponseRepository extends JpaRepository<StandupResponseEntity, Long> {
        List<StandupResponseEntity> findByWorkspaceIdOrderBySubmittedAtDesc(Long workspaceId);
        Optional<StandupResponseEntity> findByIdAndWorkspaceId(Long id, Long workspaceId);
    }

    public interface StandupCommentRepository extends JpaRepository<StandupCommentEntity, Long> {
        List<StandupCommentEntity> findByWorkspaceIdAndResponseIdOrderByCreatedAtAsc(Long workspaceId, Long responseId);
    }

    public interface MessageRepository extends JpaRepository<MessageEntity, Long> {
        List<MessageEntity> findByWorkspaceIdAndChannelNameAndDeletedFalseOrderBySentAtAsc(Long workspaceId, String channelName);
        Optional<MessageEntity> findByIdAndWorkspaceId(Long id, Long workspaceId);
    }

    public interface NotificationRepository extends JpaRepository<NotificationEntity, Long> {
        List<NotificationEntity> findByWorkspaceIdAndRecipientUserIdOrderByCreatedAtDesc(Long workspaceId, Long recipientUserId);
        Optional<NotificationEntity> findByIdAndRecipientUserId(Long id, Long recipientUserId);
    }

    public interface DecisionRecordRepository extends JpaRepository<DecisionRecordEntity, Long> {
        List<DecisionRecordEntity> findByWorkspaceIdOrderByCreatedAtDesc(Long workspaceId);
        Optional<DecisionRecordEntity> findByIdAndWorkspaceId(Long id, Long workspaceId);
    }

    public interface DecisionVersionRepository extends JpaRepository<DecisionVersionEntity, Long> {}

    public interface FileRepository extends JpaRepository<FileEntity, Long> {
        List<FileEntity> findByWorkspaceIdOrderByUploadedAtDesc(Long workspaceId);
        Optional<FileEntity> findByIdAndWorkspaceId(Long id, Long workspaceId);
    }

    public interface CalendarEventRepository extends JpaRepository<CalendarEventEntity, Long> {
        List<CalendarEventEntity> findByWorkspaceIdOrderByStartsAtUtcAsc(Long workspaceId);
    }

    public interface ActivityLogRepository extends JpaRepository<ActivityLogEntity, Long> {
        List<ActivityLogEntity> findTop100ByWorkspaceIdOrderByCreatedAtDesc(Long workspaceId);
    }

    public interface AuditLogRepository extends JpaRepository<AuditLogEntity, Long> {
        List<AuditLogEntity> findTop100ByOrderByCreatedAtDesc();
    }
}
