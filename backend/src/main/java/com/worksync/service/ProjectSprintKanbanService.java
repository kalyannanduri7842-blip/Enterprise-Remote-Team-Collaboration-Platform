package com.worksync.service;

import com.worksync.dto.WorkSyncDtos.*;
import com.worksync.entity.AgileWorkEntities.*;
import com.worksync.exception.WorkSyncExceptions.BadRequestException;
import com.worksync.exception.WorkSyncExceptions.ConflictException;
import com.worksync.exception.WorkSyncExceptions.NotFoundException;
import com.worksync.repository.WorkSyncRepositories.*;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
public class ProjectSprintKanbanService {
    private static final Set<String> VALID_COLUMNS = Set.of("BACKLOG", "TO_DO", "IN_PROGRESS", "IN_REVIEW", "BLOCKED", "DONE");

    private final ProjectRepository projectRepository;
    private final SprintRepository sprintRepository;
    private final TaskRepository taskRepository;
    private final TaskCommentRepository commentRepository;
    private final TaskChecklistRepository checklistRepository;
    private final TaskHistoryRepository historyRepository;
    private final WorkspaceMemberRepository memberRepository;
    private final StandupResponseRepository standupResponseRepository;
    private final TenantGuardService tenantGuardService;
    private final AuthAndWorkspaceService authAndWorkspaceService;
    private final SimpMessagingTemplate messagingTemplate;

    public ProjectSprintKanbanService(ProjectRepository projectRepository,
                                      SprintRepository sprintRepository,
                                      TaskRepository taskRepository,
                                      TaskCommentRepository commentRepository,
                                      TaskChecklistRepository checklistRepository,
                                      TaskHistoryRepository historyRepository,
                                      WorkspaceMemberRepository memberRepository,
                                      StandupResponseRepository standupResponseRepository,
                                      TenantGuardService tenantGuardService,
                                      AuthAndWorkspaceService authAndWorkspaceService,
                                      SimpMessagingTemplate messagingTemplate) {
        this.projectRepository = projectRepository;
        this.sprintRepository = sprintRepository;
        this.taskRepository = taskRepository;
        this.commentRepository = commentRepository;
        this.checklistRepository = checklistRepository;
        this.historyRepository = historyRepository;
        this.memberRepository = memberRepository;
        this.standupResponseRepository = standupResponseRepository;
        this.tenantGuardService = tenantGuardService;
        this.authAndWorkspaceService = authAndWorkspaceService;
        this.messagingTemplate = messagingTemplate;
    }

    public List<ProjectEntity> listProjects(String email, Long workspaceId) {
        tenantGuardService.requireMember(email, workspaceId);
        return projectRepository.findByWorkspaceIdOrderByCreatedAtDesc(workspaceId);
    }

    @Transactional
    public ProjectEntity createProject(String email, Long workspaceId, ProjectCreateRequest req) {
        var ctx = tenantGuardService.requireManagerOrOwner(email, workspaceId);
        ProjectEntity p = new ProjectEntity();
        p.setWorkspaceId(workspaceId);
        p.setProjectKey(req.projectKey().trim().toUpperCase());
        p.setName(req.name().trim());
        p.setDescription(req.description());
        p.setPriority(req.priority() != null ? req.priority().toUpperCase() : "MEDIUM");
        p.setManagerUserId(ctx.user().getId());
        p.setDeadlineAt(req.deadlineAt());
        p = projectRepository.save(p);

        authAndWorkspaceService.recordActivity(workspaceId, p.getId(), email, "PROJECT_CREATED",
            "Created project [" + p.getProjectKey() + "] " + p.getName());
        return p;
    }

    @Transactional
    public ProjectEntity archiveProject(String email, Long workspaceId, Long projectId) {
        tenantGuardService.requireManagerOrOwner(email, workspaceId);
        ProjectEntity p = projectRepository.findByIdAndWorkspaceId(projectId, workspaceId)
            .orElseThrow(() -> new NotFoundException("Project not found in workspace."));
        p.setArchived(true);
        p.setStatus("ARCHIVED");
        return projectRepository.save(p);
    }

    public List<SprintEntity> listSprints(String email, Long workspaceId) {
        tenantGuardService.requireMember(email, workspaceId);
        return sprintRepository.findByWorkspaceIdOrderByStartDateDesc(workspaceId);
    }

    @Transactional
    public SprintEntity createSprint(String email, Long workspaceId, SprintCreateRequest req) {
        tenantGuardService.requireManagerOrOwner(email, workspaceId);
        projectRepository.findByIdAndWorkspaceId(req.projectId(), workspaceId)
            .orElseThrow(() -> new NotFoundException("Project does not belong to this workspace."));
        SprintEntity sp = new SprintEntity();
        sp.setWorkspaceId(workspaceId);
        sp.setProjectId(req.projectId());
        sp.setName(req.name().trim());
        sp.setGoal(req.goal());
        sp.setPlannedPoints(req.plannedPoints() != null ? req.plannedPoints() : 20);
        sp.setStartDate(req.startDate() != null ? req.startDate() : Instant.now());
        sp.setEndDate(req.endDate() != null ? req.endDate() : Instant.now().plus(14, ChronoUnit.DAYS));
        sp = sprintRepository.save(sp);
        authAndWorkspaceService.recordActivity(workspaceId, sp.getProjectId(), email, "SPRINT_CREATED", "Created sprint " + sp.getName());
        return sp;
    }

    @Transactional
    public SprintEntity updateSprintStatus(String email, Long workspaceId, Long sprintId, SprintStatusRequest req) {
        tenantGuardService.requireManagerOrOwner(email, workspaceId);
        SprintEntity sp = sprintRepository.findByIdAndWorkspaceId(sprintId, workspaceId)
            .orElseThrow(() -> new NotFoundException("Sprint not found in workspace."));
        sp.setStatus(req.status().trim().toUpperCase());
        if (req.retrospectiveNotes() != null) sp.setRetrospectiveNotes(req.retrospectiveNotes());
        int completedPts = taskRepository.findByWorkspaceIdAndProjectIdOrderByUpdatedAtDesc(workspaceId, sp.getProjectId()).stream()
            .filter(t -> sprintId.equals(t.getSprintId()) && "DONE".equals(t.getStatus()))
            .mapToInt(TaskEntity::getStoryPoints)
            .sum();
        sp.setCompletedPoints(completedPts);
        return sprintRepository.save(sp);
    }

    public List<TaskEntity> listTasks(String email, Long workspaceId, Long projectId, String query) {
        tenantGuardService.requireMember(email, workspaceId);
        List<TaskEntity> tasks = projectId != null
            ? taskRepository.findByWorkspaceIdAndProjectIdOrderByUpdatedAtDesc(workspaceId, projectId)
            : taskRepository.findByWorkspaceIdOrderByUpdatedAtDesc(workspaceId);
        String q = query == null ? "" : query.trim().toLowerCase();
        if (q.isEmpty()) return tasks;
        return tasks.stream()
            .filter(t -> t.getTitle().toLowerCase().contains(q)
                || (t.getDescription() != null && t.getDescription().toLowerCase().contains(q)))
            .toList();
    }

    @Transactional
    public TaskEntity createTask(String email, Long workspaceId, TaskCreateRequest req) {
        tenantGuardService.requireWriteAccess(email, workspaceId);
        ProjectEntity project = projectRepository.findByIdAndWorkspaceId(req.projectId(), workspaceId)
            .orElseThrow(() -> new NotFoundException("Project not found in workspace."));
        TaskEntity t = new TaskEntity();
        t.setWorkspaceId(workspaceId);
        t.setProjectId(project.getId());
        t.setSprintId(req.sprintId());
        t.setTitle(req.title().trim());
        t.setDescription(req.description());
        t.setStatus("TO_DO");
        t.setPriority(req.priority() != null ? req.priority().toUpperCase() : "MEDIUM");
        t.setStoryPoints(req.storyPoints() != null ? req.storyPoints() : 3);
        t.setAssigneeUserId(req.assigneeUserId());
        t.setDueAt(req.dueAt());
        t = taskRepository.save(t);

        recordTaskHistory(workspaceId, t.getId(), email, "Task created in TO_DO");
        if (req.assigneeUserId() != null) {
            authAndWorkspaceService.createNotification(workspaceId, req.assigneeUserId(), "TASK_ASSIGNED",
                "New Task Assigned", email + " assigned '" + t.getTitle() + "' to you.");
        }
        recalcProjectProgress(workspaceId, project.getId());
        broadcastTaskUpdate(workspaceId, t);
        return t;
    }

    @Transactional
    public TaskEntity moveTask(String email, Long workspaceId, Long taskId, TaskMoveRequest req) {
        tenantGuardService.requireWriteAccess(email, workspaceId);
        String nextStatus = req.status().trim().toUpperCase();
        if (!VALID_COLUMNS.contains(nextStatus)) {
            throw new BadRequestException("Invalid Kanban column: " + req.status());
        }
        TaskEntity t = taskRepository.findByIdAndWorkspaceId(taskId, workspaceId)
            .orElseThrow(() -> new NotFoundException("Task not found in workspace."));
        if (!Objects.equals(t.getVersion(), req.expectedVersion())) {
            throw new ConflictException("Optimistic lock conflict: task modified by another teammate (expected v"
                + req.expectedVersion() + ", actual v" + t.getVersion() + "). Refresh and retry.");
        }
        String prev = t.getStatus();
        t.setStatus(nextStatus);
        t.setUpdatedAt(Instant.now());
        t = taskRepository.saveAndFlush(t);

        recordTaskHistory(workspaceId, t.getId(), email, "Moved status from " + prev + " -> " + nextStatus);
        authAndWorkspaceService.recordActivity(workspaceId, t.getProjectId(), email, "TASK_MOVED",
            "Moved '" + t.getTitle() + "' to " + nextStatus);
        recalcProjectProgress(workspaceId, t.getProjectId());
        broadcastTaskUpdate(workspaceId, t);
        return t;
    }

    @Transactional
    public TaskCommentEntity addComment(String email, Long workspaceId, Long taskId, TaskCommentRequest req) {
        var ctx = tenantGuardService.requireWriteAccess(email, workspaceId);
        TaskEntity t = taskRepository.findByIdAndWorkspaceId(taskId, workspaceId)
            .orElseThrow(() -> new NotFoundException("Task not found in workspace."));
        TaskCommentEntity c = new TaskCommentEntity();
        c.setWorkspaceId(workspaceId);
        c.setTaskId(taskId);
        c.setAuthorUserId(ctx.user().getId());
        c.setBody(req.body().trim());
        c = commentRepository.save(c);
        authAndWorkspaceService.processMentions(workspaceId, email, req.body(), "Task '" + t.getTitle() + "'");
        return c;
    }

    public List<TaskCommentEntity> listComments(String email, Long workspaceId, Long taskId) {
        tenantGuardService.requireMember(email, workspaceId);
        return commentRepository.findByWorkspaceIdAndTaskIdOrderByCreatedAtAsc(workspaceId, taskId);
    }

    public List<TaskChecklistEntity> listChecklists(String email, Long workspaceId, Long taskId) {
        tenantGuardService.requireMember(email, workspaceId);
        taskRepository.findByIdAndWorkspaceId(taskId, workspaceId)
            .orElseThrow(() -> new NotFoundException("Task not found."));
        return checklistRepository.findByTaskId(taskId);
    }

    @Transactional
    public TaskChecklistEntity addChecklist(String email, Long workspaceId, Long taskId, ChecklistCreateRequest req) {
        tenantGuardService.requireWriteAccess(email, workspaceId);
        taskRepository.findByIdAndWorkspaceId(taskId, workspaceId)
            .orElseThrow(() -> new NotFoundException("Task not found."));
        TaskChecklistEntity item = new TaskChecklistEntity();
        item.setTaskId(taskId);
        item.setItemTitle(req.itemTitle().trim());
        return checklistRepository.save(item);
    }

    public List<TaskHistoryEntity> getTaskHistory(String email, Long workspaceId, Long taskId) {
        tenantGuardService.requireMember(email, workspaceId);
        return historyRepository.findByWorkspaceIdAndTaskIdOrderByChangedAtDesc(workspaceId, taskId);
    }

    public WorkspaceAnalyticsDto getAnalytics(String email, Long workspaceId) {
        tenantGuardService.requireMember(email, workspaceId);
        List<ProjectEntity> projects = projectRepository.findByWorkspaceIdOrderByCreatedAtDesc(workspaceId);
        List<TaskEntity> tasks = taskRepository.findByWorkspaceIdOrderByUpdatedAtDesc(workspaceId);
        List<SprintEntity> sprints = sprintRepository.findByWorkspaceIdOrderByStartDateDesc(workspaceId);
        long members = memberRepository.findByWorkspaceId(workspaceId).size();
        long standups = standupResponseRepository.findByWorkspaceIdOrderBySubmittedAtDesc(workspaceId).size();

        long doneTasks = tasks.stream().filter(t -> "DONE".equals(t.getStatus())).count();
        long overdueTasks = tasks.stream().filter(t -> t.getDueAt() != null && t.getDueAt().isBefore(Instant.now()) && !"DONE".equals(t.getStatus())).count();

        Map<String, Object> kpis = new LinkedHashMap<>();
        kpis.put("totalProjects", projects.size());
        kpis.put("activeProjects", projects.stream().filter(p -> "ACTIVE".equals(p.getStatus())).count());
        kpis.put("totalMembers", members);
        kpis.put("totalTasks", tasks.size());
        kpis.put("completedTasks", doneTasks);
        kpis.put("pendingTasks", tasks.size() - doneTasks);
        kpis.put("overdueTasks", overdueTasks);
        kpis.put("activeSprints", sprints.stream().filter(s -> "ACTIVE".equals(s.getStatus())).count());
        kpis.put("standupResponses", standups);

        int plannedTotal = tasks.stream().mapToInt(TaskEntity::getStoryPoints).sum();
        int remainingTotal = tasks.stream().filter(t -> !"DONE".equals(t.getStatus())).mapToInt(TaskEntity::getStoryPoints).sum();
        List<Map<String, Object>> burndown = List.of(
            Map.of("day", "Day 1", "ideal", plannedTotal, "remaining", plannedTotal),
            Map.of("day", "Day 4", "ideal", Math.round(plannedTotal * 0.7), "remaining", Math.round(plannedTotal * 0.8)),
            Map.of("day", "Day 8", "ideal", Math.round(plannedTotal * 0.4), "remaining", Math.round(plannedTotal * 0.55)),
            Map.of("day", "Today", "ideal", Math.round(plannedTotal * 0.2), "remaining", remainingTotal)
        );

        List<Map<String, Object>> velocity = sprints.stream().map(s -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("sprint", s.getName());
            m.put("planned", s.getPlannedPoints());
            m.put("completed", Math.max(s.getCompletedPoints(), tasks.stream().filter(t -> s.getId().equals(t.getSprintId()) && "DONE".equals(t.getStatus())).mapToInt(TaskEntity::getStoryPoints).sum()));
            return m;
        }).toList();

        List<Map<String, Object>> workload = VALID_COLUMNS.stream().map(col -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("status", col);
            m.put("count", tasks.stream().filter(t -> col.equals(t.getStatus())).count());
            return m;
        }).toList();

        return new WorkspaceAnalyticsDto(kpis, burndown, velocity, workload);
    }

    private void recalcProjectProgress(Long workspaceId, Long projectId) {
        projectRepository.findByIdAndWorkspaceId(projectId, workspaceId).ifPresent(p -> {
            List<TaskEntity> pt = taskRepository.findByWorkspaceIdAndProjectIdOrderByUpdatedAtDesc(workspaceId, projectId);
            if (!pt.isEmpty()) {
                long done = pt.stream().filter(t -> "DONE".equals(t.getStatus())).count();
                p.setProgressPercent((int) Math.round((done * 100.0) / pt.size()));
                projectRepository.save(p);
            }
        });
    }

    private void recordTaskHistory(Long workspaceId, Long taskId, String actorEmail, String summary) {
        TaskHistoryEntity h = new TaskHistoryEntity();
        h.setWorkspaceId(workspaceId);
        h.setTaskId(taskId);
        h.setActorEmail(actorEmail);
        h.setChangeSummary(summary);
        historyRepository.save(h);
    }

    private void broadcastTaskUpdate(Long workspaceId, TaskEntity task) {
        try {
            messagingTemplate.convertAndSend("/topic/workspace/" + workspaceId + "/tasks", task);
        } catch (Exception ignored) {}
    }
}
