package com.worksync.service;

import com.worksync.dto.WorkSyncDtos.*;
import com.worksync.entity.CollaborationGovernanceEntities.ActivityLogEntity;
import com.worksync.entity.CollaborationGovernanceEntities.AuditLogEntity;
import com.worksync.entity.CollaborationGovernanceEntities.NotificationEntity;
import com.worksync.entity.CoreTenantEntities.*;
import com.worksync.exception.WorkSyncExceptions.*;
import com.worksync.repository.WorkSyncRepositories.*;
import com.worksync.security.JwtTokenProvider;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class AuthAndWorkspaceService {
    private static final Pattern MENTION_PATTERN = Pattern.compile("@([a-zA-Z0-9._-]+)");

    private final UserRepository userRepository;
    private final OrganizationRepository organizationRepository;
    private final WorkspaceRepository workspaceRepository;
    private final WorkspaceMemberRepository memberRepository;
    private final WorkspaceInvitationRepository invitationRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final UserSessionRepository sessionRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final NotificationRepository notificationRepository;
    private final ActivityLogRepository activityLogRepository;
    private final AuditLogRepository auditLogRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final TenantGuardService tenantGuardService;
    private final SimpMessagingTemplate messagingTemplate;

    public AuthAndWorkspaceService(UserRepository userRepository,
                                   OrganizationRepository organizationRepository,
                                   WorkspaceRepository workspaceRepository,
                                   WorkspaceMemberRepository memberRepository,
                                   WorkspaceInvitationRepository invitationRepository,
                                   SubscriptionRepository subscriptionRepository,
                                   UserSessionRepository sessionRepository,
                                   RefreshTokenRepository refreshTokenRepository,
                                   NotificationRepository notificationRepository,
                                   ActivityLogRepository activityLogRepository,
                                   AuditLogRepository auditLogRepository,
                                   PasswordEncoder passwordEncoder,
                                   JwtTokenProvider jwtTokenProvider,
                                   TenantGuardService tenantGuardService,
                                   SimpMessagingTemplate messagingTemplate) {
        this.userRepository = userRepository;
        this.organizationRepository = organizationRepository;
        this.workspaceRepository = workspaceRepository;
        this.memberRepository = memberRepository;
        this.invitationRepository = invitationRepository;
        this.subscriptionRepository = subscriptionRepository;
        this.sessionRepository = sessionRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.notificationRepository = notificationRepository;
        this.activityLogRepository = activityLogRepository;
        this.auditLogRepository = auditLogRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenProvider = jwtTokenProvider;
        this.tenantGuardService = tenantGuardService;
        this.messagingTemplate = messagingTemplate;
    }

    @Transactional
    public AuthResponse register(RegisterRequest req, String ip, String ua) {
        if (userRepository.existsByEmailIgnoreCase(req.email())) {
            throw new ConflictException("Account with this email already exists.");
        }
        UserEntity user = new UserEntity();
        user.setFullName(req.fullName().trim());
        user.setEmail(req.email().trim().toLowerCase());
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setJobDesignation("Workspace Owner");
        user.setDepartment("Engineering");
        user = userRepository.save(user);

        String orgName = (req.organizationName() != null && !req.organizationName().isBlank()) ? req.organizationName().trim() : user.getFullName() + " Org";
        OrganizationEntity org = new OrganizationEntity();
        org.setName(orgName);
        org.setSlug("org-" + UUID.randomUUID().toString().substring(0, 8));
        org.setIndustry("Technology");
        org = organizationRepository.save(org);

        SubscriptionEntity sub = new SubscriptionEntity();
        sub.setOrganizationId(org.getId());
        sub.setPlanCode("PRO_TRIAL");
        sub.setSeatLimit(25);
        sub.setRenewsAt(Instant.now().plus(30, ChronoUnit.DAYS));
        subscriptionRepository.save(sub);

        WorkspaceEntity ws = new WorkspaceEntity();
        ws.setOrganizationId(org.getId());
        ws.setName((req.workspaceName() != null && !req.workspaceName().isBlank()) ? req.workspaceName().trim() : orgName + " Workspace");
        ws.setSlug("ws-" + UUID.randomUUID().toString().substring(0, 8));
        ws.setSubscriptionPlan("PRO_TRIAL");
        ws = workspaceRepository.save(ws);

        WorkspaceMemberEntity wm = new WorkspaceMemberEntity();
        wm.setWorkspaceId(ws.getId());
        wm.setUserId(user.getId());
        wm.setRoleName("WORKSPACE_OWNER");
        memberRepository.save(wm);

        recordAudit(ws.getId(), user.getEmail(), "TENANT_REGISTERED", "Registered organization & workspace '" + ws.getName() + "'");
        return issueTokens(user, ip, ua);
    }

    @Transactional
    public AuthResponse login(LoginRequest req, String ip, String ua) {
        UserEntity user = userRepository.findByEmailIgnoreCase(req.email().trim())
            .orElseThrow(() -> new UnauthorizedException("Invalid credentials."));
        if (!Boolean.TRUE.equals(user.getActive()) || !passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw new UnauthorizedException("Invalid credentials or disabled account.");
        }
        recordAudit(null, user.getEmail(), "USER_LOGIN", "Signed in from " + ip);
        return issueTokens(user, ip, ua);
    }

    @Transactional(noRollbackFor = UnauthorizedException.class)
    public AuthResponse refresh(RefreshRequest req) {
        String hash = JwtTokenProvider.sha256(req.refreshToken());
        RefreshTokenEntity existing = refreshTokenRepository.findByTokenHash(hash)
            .orElseThrow(() -> new UnauthorizedException("Invalid refresh token."));
        if (existing.getUsedAt() != null || Boolean.TRUE.equals(existing.getRevoked())) {
            List<RefreshTokenEntity> family = refreshTokenRepository.findByFamilyId(existing.getFamilyId());
            family.forEach(t -> t.setRevoked(true));
            refreshTokenRepository.saveAll(family);
            throw new UnauthorizedException("Refresh token reuse detected. Token family revoked.");
        }
        if (existing.getExpiresAt().isBefore(Instant.now())) {
            throw new UnauthorizedException("Refresh token expired.");
        }
        existing.setUsedAt(Instant.now());
        refreshTokenRepository.save(existing);

        UserEntity user = userRepository.findById(existing.getUserId()).orElseThrow();
        String nextRaw = JwtTokenProvider.randomToken();
        RefreshTokenEntity next = new RefreshTokenEntity();
        next.setTokenHash(JwtTokenProvider.sha256(nextRaw));
        next.setFamilyId(existing.getFamilyId());
        next.setUserId(user.getId());
        next.setSessionId(existing.getSessionId());
        next.setExpiresAt(Instant.now().plusMillis(jwtTokenProvider.getRefreshExpirationMs()));
        refreshTokenRepository.save(next);

        UserSessionEntity sess = sessionRepository.findById(existing.getSessionId()).orElseThrow();
        String access = jwtTokenProvider.createAccessToken(user.getId(), user.getEmail(), Boolean.TRUE.equals(user.getPlatformSuperAdmin()), sess.getSessionUid());
        return new AuthResponse(access, nextRaw, sess.getSessionUid(), toUserDto(user));
    }

    public UserDto getProfile(String email) {
        return toUserDto(tenantGuardService.requireUser(email));
    }

    @Transactional
    public WorkspaceMembershipDto createWorkspace(String email, WorkspaceCreateRequest req) {
        UserEntity user = tenantGuardService.requireUser(email);
        List<WorkspaceMemberEntity> existing = memberRepository.findByUserId(user.getId());
        Long orgId = existing.isEmpty() ? organizationRepository.findAll().get(0).getId()
            : workspaceRepository.findById(existing.get(0).getWorkspaceId()).orElseThrow().getOrganizationId();

        WorkspaceEntity ws = new WorkspaceEntity();
        ws.setOrganizationId(orgId);
        ws.setName(req.name().trim());
        ws.setSlug("ws-" + UUID.randomUUID().toString().substring(0, 8));
        if (req.brandColor() != null && !req.brandColor().isBlank()) ws.setBrandColor(req.brandColor());
        if (req.subscriptionPlan() != null && !req.subscriptionPlan().isBlank()) ws.setSubscriptionPlan(req.subscriptionPlan());
        ws = workspaceRepository.save(ws);

        WorkspaceMemberEntity member = new WorkspaceMemberEntity();
        member.setWorkspaceId(ws.getId());
        member.setUserId(user.getId());
        member.setRoleName("WORKSPACE_OWNER");
        memberRepository.save(member);

        recordActivity(ws.getId(), null, email, "WORKSPACE_CREATED", "Created workspace " + ws.getName());
        return new WorkspaceMembershipDto(ws.getId(), ws.getName(), ws.getSlug(), ws.getBrandColor(), ws.getSubscriptionPlan(), "WORKSPACE_OWNER");
    }

    @Transactional
    public WorkspaceInvitationEntity inviteMember(String callerEmail, Long workspaceId, InviteMemberRequest req) {
        var ctx = tenantGuardService.requireManagerOrOwner(callerEmail, workspaceId);
        WorkspaceInvitationEntity inv = new WorkspaceInvitationEntity();
        inv.setWorkspaceId(workspaceId);
        inv.setInvitedEmail(req.email().trim().toLowerCase());
        inv.setRoleName(req.roleName().trim().toUpperCase());
        inv.setInviteToken("ws-inv-" + UUID.randomUUID().toString().substring(0, 12));
        inv.setInvitedBy(ctx.user().getId());
        final WorkspaceInvitationEntity savedInv = invitationRepository.save(inv);

        // If user already exists, also auto-notify
        userRepository.findByEmailIgnoreCase(savedInv.getInvitedEmail()).ifPresent(target ->
            createNotification(workspaceId, target.getId(), "WORKSPACE_INVITE", "Workspace Invitation",
                callerEmail + " invited you as " + savedInv.getRoleName() + " (token: " + savedInv.getInviteToken() + ")"));

        recordActivity(workspaceId, null, callerEmail, "MEMBER_INVITED", "Invited " + savedInv.getInvitedEmail() + " as " + savedInv.getRoleName());
        return savedInv;
    }

    @Transactional
    public WorkspaceMembershipDto acceptInvite(String callerEmail, String inviteToken) {
        UserEntity user = tenantGuardService.requireUser(callerEmail);
        WorkspaceInvitationEntity inv = invitationRepository.findByInviteToken(inviteToken)
            .orElseThrow(() -> new NotFoundException("Invitation token not found."));
        if (!inv.getInvitedEmail().equalsIgnoreCase(user.getEmail())) {
            throw new ForbiddenException("Invitation belongs to a different email address.");
        }
        if ("ACCEPTED".equals(inv.getStatus())) {
            throw new ConflictException("Invitation already accepted.");
        }
        inv.setStatus("ACCEPTED");
        invitationRepository.save(inv);

        WorkspaceMemberEntity wm = memberRepository.findByWorkspaceIdAndUserId(inv.getWorkspaceId(), user.getId())
            .orElseGet(WorkspaceMemberEntity::new);
        wm.setWorkspaceId(inv.getWorkspaceId());
        wm.setUserId(user.getId());
        wm.setRoleName(inv.getRoleName());
        memberRepository.save(wm);

        WorkspaceEntity ws = workspaceRepository.findById(inv.getWorkspaceId()).orElseThrow();
        recordActivity(ws.getId(), null, callerEmail, "INVITE_ACCEPTED", user.getFullName() + " joined workspace as " + inv.getRoleName());
        return new WorkspaceMembershipDto(ws.getId(), ws.getName(), ws.getSlug(), ws.getBrandColor(), ws.getSubscriptionPlan(), inv.getRoleName());
    }

    public List<Map<String, Object>> listMembers(String callerEmail, Long workspaceId) {
        tenantGuardService.requireMember(callerEmail, workspaceId);
        return memberRepository.findByWorkspaceId(workspaceId).stream().map(m -> {
            UserEntity u = userRepository.findById(m.getUserId()).orElseThrow();
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("memberId", m.getId());
            row.put("userId", u.getId());
            row.put("fullName", u.getFullName());
            row.put("email", u.getEmail());
            row.put("roleName", m.getRoleName());
            row.put("department", u.getDepartment());
            row.put("jobDesignation", u.getJobDesignation());
            row.put("skills", u.getSkills());
            row.put("timezone", u.getTimezone());
            row.put("availabilityStatus", u.getAvailabilityStatus());
            return row;
        }).toList();
    }

    @Transactional
    public Map<String, Object> updateMemberRole(String callerEmail, Long workspaceId, Long memberId, MemberRoleUpdateRequest req) {
        tenantGuardService.requireOwner(callerEmail, workspaceId);
        WorkspaceMemberEntity wm = memberRepository.findById(memberId)
            .orElseThrow(() -> new NotFoundException("Workspace member not found."));
        if (!wm.getWorkspaceId().equals(workspaceId)) {
            throw new ForbiddenException("Member belongs to a different tenant workspace.");
        }
        wm.setRoleName(req.roleName().trim().toUpperCase());
        memberRepository.save(wm);
        recordAudit(workspaceId, callerEmail, "ROLE_UPDATED", "Updated member #" + memberId + " role to " + wm.getRoleName());
        return Map.of("memberId", wm.getId(), "roleName", wm.getRoleName());
    }

    public List<WorkspaceInvitationEntity> listInvites(String callerEmail, Long workspaceId) {
        tenantGuardService.requireMember(callerEmail, workspaceId);
        return invitationRepository.findByWorkspaceIdOrderByCreatedAtDesc(workspaceId);
    }

    public List<OrganizationEntity> listOrganizations(String callerEmail) {
        UserEntity caller = tenantGuardService.requireUser(callerEmail);
        if (!Boolean.TRUE.equals(caller.getPlatformSuperAdmin())) {
            throw new ForbiddenException("Platform Super Admin access required.");
        }
        return organizationRepository.findAll();
    }

    public List<AuditLogEntity> listPlatformAudits(String callerEmail) {
        UserEntity caller = tenantGuardService.requireUser(callerEmail);
        if (!Boolean.TRUE.equals(caller.getPlatformSuperAdmin())) {
            throw new ForbiddenException("Platform Super Admin access required.");
        }
        return auditLogRepository.findTop100ByOrderByCreatedAtDesc();
    }

    public void processMentions(Long workspaceId, String actorEmail, String text, String contextTitle) {
        if (text == null || !text.contains("@")) return;
        Matcher m = MENTION_PATTERN.matcher(text);
        Set<String> tokens = new HashSet<>();
        while (m.find()) tokens.add(m.group(1).toLowerCase());
        if (tokens.isEmpty()) return;

        memberRepository.findByWorkspaceId(workspaceId).forEach(wm -> {
            userRepository.findById(wm.getUserId()).ifPresent(target -> {
                String handle = target.getEmail().split("@")[0].toLowerCase();
                String firstName = target.getFullName().split("\\s+")[0].toLowerCase();
                if (tokens.contains(handle) || tokens.contains(firstName)) {
                    createNotification(workspaceId, target.getId(), "MENTION",
                        "Mentioned in " + contextTitle,
                        actorEmail + " mentioned you: " + (text.length() > 160 ? text.substring(0, 160) : text));
                }
            });
        });
    }

    public void createNotification(Long workspaceId, Long recipientId, String type, String title, String message) {
        NotificationEntity n = new NotificationEntity();
        n.setWorkspaceId(workspaceId);
        n.setRecipientUserId(recipientId);
        n.setType(type);
        n.setTitle(title);
        n.setMessage(message);
        NotificationEntity saved = notificationRepository.save(n);
        try {
            messagingTemplate.convertAndSend("/topic/workspace/" + workspaceId + "/notifications", saved);
        } catch (Exception ignored) {
            // broker delivery best-effort during unit tests
        }
    }

    public void recordActivity(Long workspaceId, Long projectId, String actorEmail, String activityType, String summary) {
        ActivityLogEntity al = new ActivityLogEntity();
        al.setWorkspaceId(workspaceId);
        al.setProjectId(projectId);
        al.setActorEmail(actorEmail);
        al.setActivityType(activityType);
        al.setSummary(summary);
        ActivityLogEntity saved = activityLogRepository.save(al);
        try {
            messagingTemplate.convertAndSend("/topic/workspace/" + workspaceId + "/activity", saved);
        } catch (Exception ignored) {}
    }

    public void recordAudit(Long workspaceId, String actorEmail, String actionType, String details) {
        AuditLogEntity audit = new AuditLogEntity();
        audit.setWorkspaceId(workspaceId);
        audit.setActorEmail(actorEmail);
        audit.setActionType(actionType);
        audit.setDetails(details);
        auditLogRepository.save(audit);
    }

    public UserDto toUserDto(UserEntity user) {
        List<WorkspaceMembershipDto> workspaces;
        if (Boolean.TRUE.equals(user.getPlatformSuperAdmin())) {
            workspaces = workspaceRepository.findAll().stream()
                .map(w -> new WorkspaceMembershipDto(w.getId(), w.getName(), w.getSlug(), w.getBrandColor(), w.getSubscriptionPlan(), "SUPER_ADMIN"))
                .toList();
        } else {
            workspaces = memberRepository.findByUserId(user.getId()).stream()
                .map(m -> {
                    WorkspaceEntity w = workspaceRepository.findById(m.getWorkspaceId()).orElse(null);
                    return w == null ? null : new WorkspaceMembershipDto(w.getId(), w.getName(), w.getSlug(), w.getBrandColor(), w.getSubscriptionPlan(), m.getRoleName());
                })
                .filter(Objects::nonNull)
                .toList();
        }
        return new UserDto(user.getId(), user.getFullName(), user.getEmail(),
            Boolean.TRUE.equals(user.getPlatformSuperAdmin()), user.getDepartment(), user.getJobDesignation(), user.getTimezone(), workspaces);
    }

    private AuthResponse issueTokens(UserEntity user, String ip, String ua) {
        UserSessionEntity sess = new UserSessionEntity();
        sess.setSessionUid(UUID.randomUUID().toString());
        sess.setUserId(user.getId());
        sess.setIpAddress(ip == null ? "127.0.0.1" : ip);
        sess.setUserAgent(ua != null && ua.length() > 250 ? ua.substring(0, 250) : (ua == null ? "Client" : ua));
        sess = sessionRepository.save(sess);

        String rawRefresh = JwtTokenProvider.randomToken();
        RefreshTokenEntity rt = new RefreshTokenEntity();
        rt.setTokenHash(JwtTokenProvider.sha256(rawRefresh));
        rt.setFamilyId(UUID.randomUUID().toString());
        rt.setUserId(user.getId());
        rt.setSessionId(sess.getId());
        rt.setExpiresAt(Instant.now().plusMillis(jwtTokenProvider.getRefreshExpirationMs()));
        refreshTokenRepository.save(rt);

        String access = jwtTokenProvider.createAccessToken(user.getId(), user.getEmail(), Boolean.TRUE.equals(user.getPlatformSuperAdmin()), sess.getSessionUid());
        return new AuthResponse(access, rawRefresh, sess.getSessionUid(), toUserDto(user));
    }
}
