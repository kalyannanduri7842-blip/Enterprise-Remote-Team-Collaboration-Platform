package com.worksync.seed;

import com.worksync.entity.AgileWorkEntities.*;
import com.worksync.entity.CollaborationGovernanceEntities.*;
import com.worksync.entity.CoreTenantEntities.*;
import com.worksync.repository.WorkSyncRepositories.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

@Component
public class WorkSyncDataSeeder implements CommandLineRunner {
    private static final String DEMO_PWD = "WorkSync@1234";

    private final UserRepository userRepo;
    private final OrganizationRepository orgRepo;
    private final WorkspaceRepository wsRepo;
    private final WorkspaceMemberRepository wmRepo;
    private final SubscriptionRepository subRepo;
    private final ProjectRepository projRepo;
    private final SprintRepository sprintRepo;
    private final TaskRepository taskRepo;
    private final StandupRepository standupRepo;
    private final StandupResponseRepository srRepo;
    private final MessageRepository msgRepo;
    private final DecisionRecordRepository adrRepo;
    private final CalendarEventRepository calRepo;
    private final ActivityLogRepository actRepo;
    private final NotificationRepository notifRepo;
    private final PasswordEncoder passwordEncoder;

    public WorkSyncDataSeeder(UserRepository userRepo, OrganizationRepository orgRepo, WorkspaceRepository wsRepo,
                              WorkspaceMemberRepository wmRepo, SubscriptionRepository subRepo, ProjectRepository projRepo,
                              SprintRepository sprintRepo, TaskRepository taskRepo, StandupRepository standupRepo,
                              StandupResponseRepository srRepo, MessageRepository msgRepo, DecisionRecordRepository adrRepo,
                              CalendarEventRepository calRepo, ActivityLogRepository actRepo, NotificationRepository notifRepo,
                              PasswordEncoder passwordEncoder) {
        this.userRepo = userRepo;
        this.orgRepo = orgRepo;
        this.wsRepo = wsRepo;
        this.wmRepo = wmRepo;
        this.subRepo = subRepo;
        this.projRepo = projRepo;
        this.sprintRepo = sprintRepo;
        this.taskRepo = taskRepo;
        this.standupRepo = standupRepo;
        this.srRepo = srRepo;
        this.msgRepo = msgRepo;
        this.adrRepo = adrRepo;
        this.calRepo = calRepo;
        this.actRepo = actRepo;
        this.notifRepo = notifRepo;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepo.count() > 0) return;

        UserEntity superAdmin = createUser("Elena Rostova", "superadmin@worksync.demo", true, "Platform Governance", "Principal Architect", "UTC");
        UserEntity owner = createUser("Liam Chen", "owner@worksync.demo", false, "Engineering", "VP Engineering", "America/New_York");
        UserEntity pm = createUser("Sofia Patel", "pm@worksync.demo", false, "Product Delivery", "Senior Project Manager", "Europe/London");
        UserEntity lead = createUser("Daniel Brooks", "lead@worksync.demo", false, "Core Platform", "Staff Team Lead", "Asia/Kolkata");
        UserEntity dev = createUser("Aarav Mehta", "dev@worksync.demo", false, "Core Platform", "Senior Backend Engineer", "Asia/Kolkata");
        UserEntity viewer = createUser("Hannah Brooks", "viewer@worksync.demo", false, "Stakeholders", "Executive Observer", "UTC");

        OrganizationEntity orgNova = createOrg("NovaCloud Systems", "novacloud-systems", "Cloud Infrastructure");
        OrganizationEntity orgApex = createOrg("Apex FinTech Labs", "apex-fintech", "Financial Technology");

        createSub(orgNova.getId(), "ENTERPRISE", 100);
        createSub(orgApex.getId(), "PRO_GROWTH", 40);

        WorkspaceEntity wsNova = createWorkspace(orgNova.getId(), "NovaCloud Engineering", "novacloud-eng", "#6366f1", "ENTERPRISE");
        WorkspaceEntity wsApex = createWorkspace(orgApex.getId(), "Apex FinTech Core", "apex-fintech-core", "#10b981", "PRO_GROWTH");

        // Multi-tenant workspace memberships: owner has DIFFERENT roles across two workspaces; dev is ONLY in NovaCloud!
        addMember(wsNova.getId(), owner.getId(), "WORKSPACE_OWNER");
        addMember(wsNova.getId(), pm.getId(), "PROJECT_MANAGER");
        addMember(wsNova.getId(), lead.getId(), "TEAM_LEAD");
        addMember(wsNova.getId(), dev.getId(), "DEVELOPER");
        addMember(wsNova.getId(), viewer.getId(), "VIEWER");

        addMember(wsApex.getId(), owner.getId(), "VIEWER");

        ProjectEntity p1 = createProject(wsNova.getId(), "NOVA", "Distributed Sync Engine v3", "High-throughput event replication and Kanban sync.", "HIGH", pm.getId(), 50);
        ProjectEntity p2 = createProject(wsNova.getId(), "ASYNC", "Async Standup & ADR Suite", "Cross-timezone async daily workflows and ADR library.", "MEDIUM", lead.getId(), 33);
        ProjectEntity pApex = createProject(wsApex.getId(), "APEX", "Ledger Settlement Gateway", "Isolated tenant payment reconciliation service.", "CRITICAL", owner.getId(), 25);

        SprintEntity sp1 = createSprint(wsNova.getId(), p1.getId(), "Sprint 24 — Real-Time Kanban", "Deliver optimistic @Version board + STOMP updates", 21, 8);
        SprintEntity spApex = createSprint(wsApex.getId(), pApex.getId(), "Apex Sprint 1", "Isolated FinTech ledger hardening", 13, 0);

        createTask(wsNova.getId(), p1.getId(), sp1.getId(), "Implement Optimistic @Version Kanban Lock", "DONE", "HIGH", 5, dev.getId());
        createTask(wsNova.getId(), p1.getId(), sp1.getId(), "Wire STOMP WebSocket Workspace Channels", "IN_REVIEW", "HIGH", 5, lead.getId());
        createTask(wsNova.getId(), p1.getId(), sp1.getId(), "Add @Mention Notification Routing", "IN_PROGRESS", "MEDIUM", 3, dev.getId());
        createTask(wsNova.getId(), p2.getId(), sp1.getId(), "Publish ADR-001 Tenant Isolation Architecture", "TO_DO", "HIGH", 3, owner.getId());
        createTask(wsNova.getId(), p2.getId(), sp1.getId(), "Fix Redis Cache Failover Timeout", "BLOCKED", "CRITICAL", 5, dev.getId());
        createTask(wsApex.getId(), pApex.getId(), spApex.getId(), "Confidential FinTech Regulatory Report", "TO_DO", "CRITICAL", 8, owner.getId());

        StandupEntity st = new StandupEntity();
        st.setWorkspaceId(wsNova.getId());
        st.setProjectId(p1.getId());
        st.setStandupDate(LocalDate.now().toString());
        st.setTeamName("Core Distributed Team");
        st = standupRepo.save(st);

        StandupResponseEntity sr1 = new StandupResponseEntity();
        sr1.setWorkspaceId(wsNova.getId());
        sr1.setStandupId(st.getId());
        sr1.setUserId(dev.getId());
        sr1.setCompletedYesterday("Finished optimistic locking tests for Kanban task transitions.");
        sr1.setWorkingToday("Wiring real-time @mention alerts and WebSocket channel guards.");
        sr1.setBlockers("Waiting on Redis cluster failover benchmark review.");
        sr1.setNeedsHelpFrom("@lead for timeout tuning");
        sr1.setHasBlocker(true);
        srRepo.save(sr1);

        MessageEntity msg = new MessageEntity();
        msg.setWorkspaceId(wsNova.getId());
        msg.setProjectId(p1.getId());
        msg.setChannelName("general");
        msg.setSenderUserId(lead.getId());
        msg.setBody("Welcome to NovaCloud Engineering async hub! @dev please review Sprint 24 blockers when online.");
        msgRepo.save(msg);

        DecisionRecordEntity adr = new DecisionRecordEntity();
        adr.setWorkspaceId(wsNova.getId());
        adr.setProjectId(p1.getId());
        adr.setAdrCode("ADR-001");
        adr.setTitle("Enforce Server-Side Workspace Tenant Guard on REST & STOMP");
        adr.setCategory("ARCHITECTURE");
        adr.setStatus("ACCEPTED");
        adr.setContextText("Client-supplied workspace IDs must never bypass multi-tenant authorization boundaries.");
        adr.setSelectedSolution("Validate workspace_members and per-workspace role inside TenantGuardService and WebSocket ChannelInterceptor.");
        adr.setAlternativesConsidered("Trusting JWT claims alone (rejected because cross-workspace role changes require live lookup).");
        adr.setOutcomeNotes("Eliminated cross-tenant IDOR surface across all 39 tables.");
        adr.setAuthorUserId(owner.getId());
        adrRepo.save(adr);

        CalendarEventEntity ce = new CalendarEventEntity();
        ce.setWorkspaceId(wsNova.getId());
        ce.setProjectId(p1.getId());
        ce.setTitle("Sprint 24 Async Review & Demo (UTC)");
        ce.setEventType("SPRINT_DEADLINE");
        ce.setStartsAtUtc(Instant.now().plus(3, ChronoUnit.DAYS));
        ce.setEndsAtUtc(Instant.now().plus(3, ChronoUnit.DAYS).plus(1, ChronoUnit.HOURS));
        ce.setOrganizerEmail(pm.getEmail());
        calRepo.save(ce);

        ActivityLogEntity al = new ActivityLogEntity();
        al.setWorkspaceId(wsNova.getId());
        al.setProjectId(p1.getId());
        al.setActorEmail(owner.getEmail());
        al.setActivityType("WORKSPACE_READY");
        al.setSummary("NovaCloud Engineering workspace bootstrapped with Sprint 24 and ADR-001.");
        actRepo.save(al);

        NotificationEntity notif = new NotificationEntity();
        notif.setWorkspaceId(wsNova.getId());
        notif.setRecipientUserId(dev.getId());
        notif.setType("MENTION");
        notif.setTitle("Mentioned in #general");
        notif.setMessage("Daniel Brooks mentioned @dev in Sprint 24 thread.");
        notifRepo.save(notif);

        System.out.println("[WorkSync Seed] Seeded 2 isolated workspaces, 6 role accounts, Sprint 24, Kanban board, async standups & ADR-001.");
    }

    private UserEntity createUser(String name, String email, boolean sa, String dept, String title, String tz) {
        UserEntity u = new UserEntity();
        u.setFullName(name);
        u.setEmail(email);
        u.setPasswordHash(passwordEncoder.encode(DEMO_PWD));
        u.setPlatformSuperAdmin(sa);
        u.setDepartment(dept);
        u.setJobDesignation(title);
        u.setTimezone(tz);
        u.setSkills("Java, Spring Boot, React, TypeScript");
        return userRepo.save(u);
    }

    private OrganizationEntity createOrg(String name, String slug, String industry) {
        OrganizationEntity o = new OrganizationEntity();
        o.setName(name); o.setSlug(slug); o.setIndustry(industry);
        return orgRepo.save(o);
    }

    private void createSub(Long orgId, String plan, int seats) {
        SubscriptionEntity s = new SubscriptionEntity();
        s.setOrganizationId(orgId); s.setPlanCode(plan); s.setSeatLimit(seats);
        s.setRenewsAt(Instant.now().plus(90, ChronoUnit.DAYS));
        subRepo.save(s);
    }

    private WorkspaceEntity createWorkspace(Long orgId, String name, String slug, String color, String plan) {
        WorkspaceEntity w = new WorkspaceEntity();
        w.setOrganizationId(orgId); w.setName(name); w.setSlug(slug);
        w.setBrandColor(color); w.setSubscriptionPlan(plan);
        return wsRepo.save(w);
    }

    private void addMember(Long wsId, Long userId, String role) {
        WorkspaceMemberEntity wm = new WorkspaceMemberEntity();
        wm.setWorkspaceId(wsId); wm.setUserId(userId); wm.setRoleName(role);
        wmRepo.save(wm);
    }

    private ProjectEntity createProject(Long wsId, String key, String name, String desc, String prio, Long mgrId, int pct) {
        ProjectEntity p = new ProjectEntity();
        p.setWorkspaceId(wsId); p.setProjectKey(key); p.setName(name); p.setDescription(desc);
        p.setPriority(prio); p.setManagerUserId(mgrId); p.setProgressPercent(pct);
        p.setDeadlineAt(Instant.now().plus(21, ChronoUnit.DAYS));
        return projRepo.save(p);
    }

    private SprintEntity createSprint(Long wsId, Long projId, String name, String goal, int planned, int done) {
        SprintEntity s = new SprintEntity();
        s.setWorkspaceId(wsId); s.setProjectId(projId); s.setName(name); s.setGoal(goal);
        s.setPlannedPoints(planned); s.setCompletedPoints(done);
        s.setStartDate(Instant.now().minus(5, ChronoUnit.DAYS));
        s.setEndDate(Instant.now().plus(9, ChronoUnit.DAYS));
        return sprintRepo.save(s);
    }

    private TaskEntity createTask(Long wsId, Long projId, Long sprId, String title, String status, String prio, int pts, Long assigneeId) {
        TaskEntity t = new TaskEntity();
        t.setWorkspaceId(wsId); t.setProjectId(projId); t.setSprintId(sprId);
        t.setTitle(title); t.setStatus(status); t.setPriority(prio);
        t.setStoryPoints(pts); t.setAssigneeUserId(assigneeId);
        t.setDueAt(Instant.now().plus(4, ChronoUnit.DAYS));
        return taskRepo.save(t);
    }
}
