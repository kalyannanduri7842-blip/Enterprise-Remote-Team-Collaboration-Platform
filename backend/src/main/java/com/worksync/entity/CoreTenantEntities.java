package com.worksync.entity;

import jakarta.persistence.*;
import java.time.Instant;

public final class CoreTenantEntities {
    private CoreTenantEntities() {}

    @Entity
    @Table(name = "users")
    public static class UserEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "full_name", nullable = false, length = 120)
        private String fullName;
        @Column(nullable = false, unique = true, length = 160)
        private String email;
        @Column(name = "password_hash", nullable = false, length = 255)
        private String passwordHash;
        @Column(name = "platform_super_admin", nullable = false)
        private Boolean platformSuperAdmin = false;
        @Column(nullable = false)
        private Boolean active = true;
        @Column(name = "email_verified", nullable = false)
        private Boolean emailVerified = true;
        @Column(name = "job_designation", length = 120)
        private String jobDesignation;
        @Column(length = 100)
        private String department;
        @Column(length = 255)
        private String skills;
        @Column(nullable = false, length = 60)
        private String timezone = "UTC";
        @Column(name = "availability_status", nullable = false, length = 40)
        private String availabilityStatus = "ONLINE";
        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPasswordHash() { return passwordHash; }
        public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }
        public Boolean getPlatformSuperAdmin() { return platformSuperAdmin; }
        public void setPlatformSuperAdmin(Boolean platformSuperAdmin) { this.platformSuperAdmin = platformSuperAdmin; }
        public Boolean getActive() { return active; }
        public void setActive(Boolean active) { this.active = active; }
        public Boolean getEmailVerified() { return emailVerified; }
        public void setEmailVerified(Boolean emailVerified) { this.emailVerified = emailVerified; }
        public String getJobDesignation() { return jobDesignation; }
        public void setJobDesignation(String jobDesignation) { this.jobDesignation = jobDesignation; }
        public String getDepartment() { return department; }
        public void setDepartment(String department) { this.department = department; }
        public String getSkills() { return skills; }
        public void setSkills(String skills) { this.skills = skills; }
        public String getTimezone() { return timezone; }
        public void setTimezone(String timezone) { this.timezone = timezone; }
        public String getAvailabilityStatus() { return availabilityStatus; }
        public void setAvailabilityStatus(String availabilityStatus) { this.availabilityStatus = availabilityStatus; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }

    @Entity
    @Table(name = "organizations")
    public static class OrganizationEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(nullable = false, length = 140)
        private String name;
        @Column(nullable = false, unique = true, length = 100)
        private String slug;
        @Column(length = 80)
        private String industry;
        @Column(nullable = false)
        private Boolean active = true;
        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getSlug() { return slug; }
        public void setSlug(String slug) { this.slug = slug; }
        public String getIndustry() { return industry; }
        public void setIndustry(String industry) { this.industry = industry; }
        public Boolean getActive() { return active; }
        public void setActive(Boolean active) { this.active = active; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }

    @Entity
    @Table(name = "workspaces")
    public static class WorkspaceEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "organization_id", nullable = false)
        private Long organizationId;
        @Column(nullable = false, length = 140)
        private String name;
        @Column(nullable = false, unique = true, length = 100)
        private String slug;
        @Column(name = "brand_color", nullable = false, length = 30)
        private String brandColor = "#6366f1";
        @Column(name = "subscription_plan", nullable = false, length = 40)
        private String subscriptionPlan = "ENTERPRISE";
        @Column(nullable = false)
        private Boolean active = true;
        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getOrganizationId() { return organizationId; }
        public void setOrganizationId(Long organizationId) { this.organizationId = organizationId; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getSlug() { return slug; }
        public void setSlug(String slug) { this.slug = slug; }
        public String getBrandColor() { return brandColor; }
        public void setBrandColor(String brandColor) { this.brandColor = brandColor; }
        public String getSubscriptionPlan() { return subscriptionPlan; }
        public void setSubscriptionPlan(String subscriptionPlan) { this.subscriptionPlan = subscriptionPlan; }
        public Boolean getActive() { return active; }
        public void setActive(Boolean active) { this.active = active; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }

    @Entity
    @Table(name = "workspace_members")
    public static class WorkspaceMemberEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "workspace_id", nullable = false)
        private Long workspaceId;
        @Column(name = "user_id", nullable = false)
        private Long userId;
        @Column(name = "role_name", nullable = false, length = 50)
        private String roleName;
        @Column(name = "joined_at", nullable = false)
        private Instant joinedAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getWorkspaceId() { return workspaceId; }
        public void setWorkspaceId(Long workspaceId) { this.workspaceId = workspaceId; }
        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }
        public String getRoleName() { return roleName; }
        public void setRoleName(String roleName) { this.roleName = roleName; }
        public Instant getJoinedAt() { return joinedAt; }
        public void setJoinedAt(Instant joinedAt) { this.joinedAt = joinedAt; }
    }

    @Entity
    @Table(name = "workspace_invitations")
    public static class WorkspaceInvitationEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "workspace_id", nullable = false)
        private Long workspaceId;
        @Column(name = "invited_email", nullable = false, length = 160)
        private String invitedEmail;
        @Column(name = "role_name", nullable = false, length = 50)
        private String roleName;
        @Column(name = "invite_token", nullable = false, unique = true, length = 128)
        private String inviteToken;
        @Column(nullable = false, length = 30)
        private String status = "PENDING";
        @Column(name = "invited_by", nullable = false)
        private Long invitedBy;
        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getWorkspaceId() { return workspaceId; }
        public void setWorkspaceId(Long workspaceId) { this.workspaceId = workspaceId; }
        public String getInvitedEmail() { return invitedEmail; }
        public void setInvitedEmail(String invitedEmail) { this.invitedEmail = invitedEmail; }
        public String getRoleName() { return roleName; }
        public void setRoleName(String roleName) { this.roleName = roleName; }
        public String getInviteToken() { return inviteToken; }
        public void setInviteToken(String inviteToken) { this.inviteToken = inviteToken; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public Long getInvitedBy() { return invitedBy; }
        public void setInvitedBy(Long invitedBy) { this.invitedBy = invitedBy; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }

    @Entity
    @Table(name = "subscriptions")
    public static class SubscriptionEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "organization_id", nullable = false)
        private Long organizationId;
        @Column(name = "plan_code", nullable = false, length = 40)
        private String planCode;
        @Column(name = "seat_limit", nullable = false)
        private Integer seatLimit;
        @Column(nullable = false, length = 30)
        private String status = "ACTIVE";
        @Column(name = "renews_at", nullable = false)
        private Instant renewsAt;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getOrganizationId() { return organizationId; }
        public void setOrganizationId(Long organizationId) { this.organizationId = organizationId; }
        public String getPlanCode() { return planCode; }
        public void setPlanCode(String planCode) { this.planCode = planCode; }
        public Integer getSeatLimit() { return seatLimit; }
        public void setSeatLimit(Integer seatLimit) { this.seatLimit = seatLimit; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public Instant getRenewsAt() { return renewsAt; }
        public void setRenewsAt(Instant renewsAt) { this.renewsAt = renewsAt; }
    }

    @Entity
    @Table(name = "user_sessions")
    public static class UserSessionEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "session_uid", nullable = false, unique = true, length = 64)
        private String sessionUid;
        @Column(name = "user_id", nullable = false)
        private Long userId;
        @Column(name = "ip_address", nullable = false, length = 64)
        private String ipAddress;
        @Column(name = "user_agent", nullable = false, length = 255)
        private String userAgent;
        @Column(nullable = false)
        private Boolean active = true;
        @Column(name = "created_at", nullable = false)
        private Instant createdAt = Instant.now();

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getSessionUid() { return sessionUid; }
        public void setSessionUid(String sessionUid) { this.sessionUid = sessionUid; }
        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }
        public String getIpAddress() { return ipAddress; }
        public void setIpAddress(String ipAddress) { this.ipAddress = ipAddress; }
        public String getUserAgent() { return userAgent; }
        public void setUserAgent(String userAgent) { this.userAgent = userAgent; }
        public Boolean getActive() { return active; }
        public void setActive(Boolean active) { this.active = active; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }

    @Entity
    @Table(name = "refresh_tokens")
    public static class RefreshTokenEntity {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        @Column(name = "token_hash", nullable = false, unique = true, length = 128)
        private String tokenHash;
        @Column(name = "family_id", nullable = false, length = 64)
        private String familyId;
        @Column(name = "user_id", nullable = false)
        private Long userId;
        @Column(name = "session_id", nullable = false)
        private Long sessionId;
        @Column(name = "expires_at", nullable = false)
        private Instant expiresAt;
        @Column(name = "used_at")
        private Instant usedAt;
        @Column(nullable = false)
        private Boolean revoked = false;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getTokenHash() { return tokenHash; }
        public void setTokenHash(String tokenHash) { this.tokenHash = tokenHash; }
        public String getFamilyId() { return familyId; }
        public void setFamilyId(String familyId) { this.familyId = familyId; }
        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }
        public Long getSessionId() { return sessionId; }
        public void setSessionId(Long sessionId) { this.sessionId = sessionId; }
        public Instant getExpiresAt() { return expiresAt; }
        public void setExpiresAt(Instant expiresAt) { this.expiresAt = expiresAt; }
        public Instant getUsedAt() { return usedAt; }
        public void setUsedAt(Instant usedAt) { this.usedAt = usedAt; }
        public Boolean getRevoked() { return revoked; }
        public void setRevoked(Boolean revoked) { this.revoked = revoked; }
    }
}
