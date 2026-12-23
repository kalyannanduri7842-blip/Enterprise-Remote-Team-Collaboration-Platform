package com.worksync.service;

import com.worksync.entity.CoreTenantEntities.UserEntity;
import com.worksync.entity.CoreTenantEntities.WorkspaceMemberEntity;
import com.worksync.exception.WorkSyncExceptions.ForbiddenException;
import com.worksync.exception.WorkSyncExceptions.NotFoundException;
import com.worksync.repository.WorkSyncRepositories.UserRepository;
import com.worksync.repository.WorkSyncRepositories.WorkspaceMemberRepository;
import org.springframework.stereotype.Service;

import java.util.Set;

@Service
public class TenantGuardService {
    private static final Set<String> WRITE_ROLES = Set.of("WORKSPACE_OWNER", "PROJECT_MANAGER", "TEAM_LEAD", "DEVELOPER");
    private static final Set<String> LEAD_OR_HIGHER = Set.of("WORKSPACE_OWNER", "PROJECT_MANAGER", "TEAM_LEAD");
    private static final Set<String> ADMIN_OR_PM = Set.of("WORKSPACE_OWNER", "PROJECT_MANAGER");

    private final UserRepository userRepository;
    private final WorkspaceMemberRepository memberRepository;

    public TenantGuardService(UserRepository userRepository, WorkspaceMemberRepository memberRepository) {
        this.userRepository = userRepository;
        this.memberRepository = memberRepository;
    }

    public UserEntity requireUser(String email) {
        return userRepository.findByEmailIgnoreCase(email)
            .orElseThrow(() -> new NotFoundException("Account not found: " + email));
    }

    public WorkspaceContext requireMember(String email, Long workspaceId) {
        UserEntity user = requireUser(email);
        if (Boolean.TRUE.equals(user.getPlatformSuperAdmin())) {
            WorkspaceMemberEntity maybeMember = memberRepository.findByWorkspaceIdAndUserId(workspaceId, user.getId()).orElse(null);
            return new WorkspaceContext(user, workspaceId, maybeMember != null ? maybeMember.getRoleName() : "SUPER_ADMIN");
        }
        WorkspaceMemberEntity member = memberRepository.findByWorkspaceIdAndUserId(workspaceId, user.getId())
            .orElseThrow(() -> new ForbiddenException("Tenant isolation: you are not a member of workspace #" + workspaceId));
        return new WorkspaceContext(user, workspaceId, member.getRoleName());
    }

    public WorkspaceContext requireWriteAccess(String email, Long workspaceId) {
        WorkspaceContext ctx = requireMember(email, workspaceId);
        if (!Boolean.TRUE.equals(ctx.user().getPlatformSuperAdmin()) && !WRITE_ROLES.contains(ctx.roleName())) {
            throw new ForbiddenException("Read-only workspace role (" + ctx.roleName() + ") cannot modify resources.");
        }
        return ctx;
    }

    public WorkspaceContext requireLeadAccess(String email, Long workspaceId) {
        WorkspaceContext ctx = requireMember(email, workspaceId);
        if (!Boolean.TRUE.equals(ctx.user().getPlatformSuperAdmin()) && !LEAD_OR_HIGHER.contains(ctx.roleName())) {
            throw new ForbiddenException("Team Lead, Project Manager, or Workspace Owner role required.");
        }
        return ctx;
    }

    public WorkspaceContext requireManagerOrOwner(String email, Long workspaceId) {
        WorkspaceContext ctx = requireMember(email, workspaceId);
        if (!Boolean.TRUE.equals(ctx.user().getPlatformSuperAdmin()) && !ADMIN_OR_PM.contains(ctx.roleName())) {
            throw new ForbiddenException("Project Manager or Workspace Owner role required.");
        }
        return ctx;
    }

    public WorkspaceContext requireOwner(String email, Long workspaceId) {
        WorkspaceContext ctx = requireMember(email, workspaceId);
        if (!Boolean.TRUE.equals(ctx.user().getPlatformSuperAdmin()) && !"WORKSPACE_OWNER".equals(ctx.roleName())) {
            throw new ForbiddenException("Workspace Owner authority required.");
        }
        return ctx;
    }

    public record WorkspaceContext(UserEntity user, Long workspaceId, String roleName) {}
}
