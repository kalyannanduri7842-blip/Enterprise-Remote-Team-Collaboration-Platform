package com.worksync.service;

import com.worksync.dto.WorkSyncDtos.*;
import com.worksync.entity.AgileWorkEntities.*;
import com.worksync.entity.CollaborationGovernanceEntities.*;
import com.worksync.exception.WorkSyncExceptions.BadRequestException;
import com.worksync.exception.WorkSyncExceptions.ForbiddenException;
import com.worksync.exception.WorkSyncExceptions.NotFoundException;
import com.worksync.repository.WorkSyncRepositories.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.util.*;

@Service
public class CollaborationService {
    private static final Set<String> ALLOWED_EXT = Set.of("pdf", "png", "jpg", "jpeg", "md", "txt", "json", "csv");

    private final StandupRepository standupRepository;
    private final StandupResponseRepository responseRepository;
    private final StandupCommentRepository standupCommentRepository;
    private final MessageRepository messageRepository;
    private final DecisionRecordRepository decisionRepository;
    private final DecisionVersionRepository decisionVersionRepository;
    private final FileRepository fileRepository;
    private final CalendarEventRepository calendarRepository;
    private final NotificationRepository notificationRepository;
    private final ActivityLogRepository activityLogRepository;
    private final UserRepository userRepository;
    private final TenantGuardService tenantGuardService;
    private final AuthAndWorkspaceService authAndWorkspaceService;
    private final SimpMessagingTemplate messagingTemplate;
    private final Path uploadRoot;

    public CollaborationService(StandupRepository standupRepository,
                                StandupResponseRepository responseRepository,
                                StandupCommentRepository standupCommentRepository,
                                MessageRepository messageRepository,
                                DecisionRecordRepository decisionRepository,
                                DecisionVersionRepository decisionVersionRepository,
                                FileRepository fileRepository,
                                CalendarEventRepository calendarRepository,
                                NotificationRepository notificationRepository,
                                ActivityLogRepository activityLogRepository,
                                UserRepository userRepository,
                                TenantGuardService tenantGuardService,
                                AuthAndWorkspaceService authAndWorkspaceService,
                                SimpMessagingTemplate messagingTemplate,
                                @Value("${worksync.upload-dir:./uploads}") String uploadDir) {
        this.standupRepository = standupRepository;
        this.responseRepository = responseRepository;
        this.standupCommentRepository = standupCommentRepository;
        this.messageRepository = messageRepository;
        this.decisionRepository = decisionRepository;
        this.decisionVersionRepository = decisionVersionRepository;
        this.fileRepository = fileRepository;
        this.calendarRepository = calendarRepository;
        this.notificationRepository = notificationRepository;
        this.activityLogRepository = activityLogRepository;
        this.userRepository = userRepository;
        this.tenantGuardService = tenantGuardService;
        this.authAndWorkspaceService = authAndWorkspaceService;
        this.messagingTemplate = messagingTemplate;
        this.uploadRoot = Paths.get(uploadDir).toAbsolutePath().normalize();
    }

    @Transactional
    public StandupResponseEntity submitStandup(String email, Long workspaceId, StandupSubmitRequest req) {
        var ctx = tenantGuardService.requireWriteAccess(email, workspaceId);
        String today = LocalDate.now().toString();
        StandupEntity standup = standupRepository.findFirstByWorkspaceIdAndStandupDateOrderByIdDesc(workspaceId, today)
            .orElseGet(() -> {
                StandupEntity s = new StandupEntity();
                s.setWorkspaceId(workspaceId);
                s.setProjectId(req.projectId());
                s.setStandupDate(today);
                s.setTeamName(req.teamName() != null ? req.teamName() : "Core Engineering");
                return standupRepository.save(s);
            });

        boolean hasBlocker = req.blockers() != null && !req.blockers().isBlank() && !"none".equalsIgnoreCase(req.blockers().trim());
        StandupResponseEntity resp = new StandupResponseEntity();
        resp.setWorkspaceId(workspaceId);
        resp.setStandupId(standup.getId());
        resp.setUserId(ctx.user().getId());
        resp.setCompletedYesterday(req.completedYesterday().trim());
        resp.setWorkingToday(req.workingToday().trim());
        resp.setBlockers(req.blockers().trim());
        resp.setNeedsHelpFrom(req.needsHelpFrom());
        resp.setHasBlocker(hasBlocker);
        resp = responseRepository.save(resp);

        authAndWorkspaceService.processMentions(workspaceId, email, req.needsHelpFrom() + " " + req.blockers(), "Daily Standup");
        authAndWorkspaceService.recordActivity(workspaceId, req.projectId(), email, "STANDUP_SUBMITTED",
            ctx.user().getFullName() + " posted async standup" + (hasBlocker ? " (BLOCKER FLAGGED)" : ""));
        return resp;
    }

    public List<Map<String, Object>> listStandups(String email, Long workspaceId) {
        tenantGuardService.requireMember(email, workspaceId);
        return responseRepository.findByWorkspaceIdOrderBySubmittedAtDesc(workspaceId).stream().map(r -> {
            var u = userRepository.findById(r.getUserId()).orElse(null);
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", r.getId());
            m.put("authorName", u != null ? u.getFullName() : "Member");
            m.put("authorEmail", u != null ? u.getEmail() : "");
            m.put("completedYesterday", r.getCompletedYesterday());
            m.put("workingToday", r.getWorkingToday());
            m.put("blockers", r.getBlockers());
            m.put("needsHelpFrom", r.getNeedsHelpFrom());
            m.put("hasBlocker", r.getHasBlocker());
            m.put("reviewedByLead", r.getReviewedByLead());
            m.put("submittedAt", r.getSubmittedAt());
            m.put("comments", standupCommentRepository.findByWorkspaceIdAndResponseIdOrderByCreatedAtAsc(workspaceId, r.getId()));
            return m;
        }).toList();
    }

    @Transactional
    public StandupCommentEntity reviewStandup(String email, Long workspaceId, Long responseId, StandupCommentRequest req) {
        var ctx = tenantGuardService.requireLeadAccess(email, workspaceId);
        StandupResponseEntity resp = responseRepository.findByIdAndWorkspaceId(responseId, workspaceId)
            .orElseThrow(() -> new NotFoundException("Standup entry not found."));
        resp.setReviewedByLead(true);
        responseRepository.save(resp);

        StandupCommentEntity c = new StandupCommentEntity();
        c.setWorkspaceId(workspaceId);
        c.setResponseId(responseId);
        c.setAuthorUserId(ctx.user().getId());
        c.setCommentBody(req.commentBody().trim());
        c = standupCommentRepository.save(c);
        authAndWorkspaceService.processMentions(workspaceId, email, req.commentBody(), "Standup Review");
        return c;
    }

    @Transactional
    public Map<String, Object> sendMessage(String email, Long workspaceId, MessageSendRequest req) {
        var ctx = tenantGuardService.requireWriteAccess(email, workspaceId);
        MessageEntity msg = new MessageEntity();
        msg.setWorkspaceId(workspaceId);
        msg.setProjectId(req.projectId());
        msg.setChannelName(req.channelName().trim().toLowerCase());
        msg.setSenderUserId(ctx.user().getId());
        msg.setBody(req.body().trim());
        msg = messageRepository.save(msg);

        authAndWorkspaceService.processMentions(workspaceId, email, req.body(), "#" + msg.getChannelName());
        Map<String, Object> payload = toMessageMap(msg, ctx.user().getFullName(), ctx.user().getEmail());
        try {
            messagingTemplate.convertAndSend("/topic/workspace/" + workspaceId + "/messages", payload);
        } catch (Exception ignored) {}
        return payload;
    }

    public List<Map<String, Object>> listMessages(String email, Long workspaceId, String channel) {
        tenantGuardService.requireMember(email, workspaceId);
        String chan = (channel == null || channel.isBlank()) ? "general" : channel.trim().toLowerCase();
        return messageRepository.findByWorkspaceIdAndChannelNameAndDeletedFalseOrderBySentAtAsc(workspaceId, chan)
            .stream().map(m -> {
                var u = userRepository.findById(m.getSenderUserId()).orElse(null);
                return toMessageMap(m, u != null ? u.getFullName() : "Member", u != null ? u.getEmail() : "");
            }).toList();
    }

    @Transactional
    public void deleteMessage(String email, Long workspaceId, Long messageId) {
        var ctx = tenantGuardService.requireWriteAccess(email, workspaceId);
        MessageEntity m = messageRepository.findByIdAndWorkspaceId(messageId, workspaceId)
            .orElseThrow(() -> new NotFoundException("Message not found."));
        boolean privileged = Set.of("WORKSPACE_OWNER", "PROJECT_MANAGER", "TEAM_LEAD").contains(ctx.roleName());
        if (!m.getSenderUserId().equals(ctx.user().getId()) && !privileged) {
            throw new ForbiddenException("Only the sender or workspace leads can delete messages.");
        }
        m.setDeleted(true);
        messageRepository.save(m);
    }

    public List<DecisionRecordEntity> listDecisions(String email, Long workspaceId) {
        tenantGuardService.requireMember(email, workspaceId);
        return decisionRepository.findByWorkspaceIdOrderByCreatedAtDesc(workspaceId);
    }

    @Transactional
    public DecisionRecordEntity createDecision(String email, Long workspaceId, DecisionCreateRequest req) {
        var ctx = tenantGuardService.requireWriteAccess(email, workspaceId);
        DecisionRecordEntity d = new DecisionRecordEntity();
        d.setWorkspaceId(workspaceId);
        d.setProjectId(req.projectId());
        d.setAdrCode(req.adrCode().trim().toUpperCase());
        d.setTitle(req.title().trim());
        d.setCategory(req.category() != null ? req.category().toUpperCase() : "ARCHITECTURE");
        d.setContextText(req.contextText());
        d.setSelectedSolution(req.selectedSolution());
        d.setAlternativesConsidered(req.alternativesConsidered());
        d.setOutcomeNotes(req.outcomeNotes());
        d.setAuthorUserId(ctx.user().getId());
        d = decisionRepository.save(d);

        DecisionVersionEntity dv = new DecisionVersionEntity();
        dv.setDecisionId(d.getId());
        dv.setVersionNumber(1);
        dv.setChangeSummary("Initial ADR accepted");
        dv.setEditedBy(ctx.user().getId());
        decisionVersionRepository.save(dv);

        authAndWorkspaceService.processMentions(workspaceId, email, req.contextText() + " " + req.selectedSolution(), d.getAdrCode());
        authAndWorkspaceService.recordActivity(workspaceId, req.projectId(), email, "DECISION_RECORDED",
            "Published " + d.getAdrCode() + ": " + d.getTitle());
        return d;
    }

    @Transactional
    public FileEntity uploadFile(String email, Long workspaceId, Long projectId, MultipartFile file) {
        var ctx = tenantGuardService.requireWriteAccess(email, workspaceId);
        if (file == null || file.isEmpty()) throw new BadRequestException("File is empty.");
        if (file.getSize() > 10 * 1024 * 1024) throw new BadRequestException("File size exceeds 10MB limit.");
        String orig = Objects.requireNonNullElse(file.getOriginalFilename(), "document.txt").replaceAll("[^a-zA-Z0-9._-]", "_");
        int dot = orig.lastIndexOf('.');
        String ext = dot > 0 ? orig.substring(dot + 1).toLowerCase() : "";
        if (!ALLOWED_EXT.contains(ext)) {
            throw new BadRequestException("File type '." + ext + "' is not permitted. Allowed: " + ALLOWED_EXT);
        }
        String storageKey = "ws-" + workspaceId + "-" + UUID.randomUUID() + "-" + orig;
        try {
            Files.createDirectories(uploadRoot);
            Path dest = uploadRoot.resolve(storageKey).normalize();
            if (!dest.startsWith(uploadRoot)) throw new BadRequestException("Invalid path traversal attempt.");
            file.transferTo(dest);
        } catch (Exception ex) {
            throw new IllegalStateException("Unable to store uploaded file safely.", ex);
        }

        FileEntity fe = new FileEntity();
        fe.setWorkspaceId(workspaceId);
        fe.setProjectId(projectId);
        fe.setOriginalFilename(orig);
        fe.setContentType(file.getContentType() != null ? file.getContentType() : "application/octet-stream");
        fe.setSizeBytes(file.getSize());
        fe.setStorageKey(storageKey);
        fe.setUploadedBy(ctx.user().getId());
        fe = fileRepository.save(fe);

        authAndWorkspaceService.recordActivity(workspaceId, projectId, email, "FILE_UPLOADED", "Uploaded " + orig);
        return fe;
    }

    public List<FileEntity> listFiles(String email, Long workspaceId) {
        tenantGuardService.requireMember(email, workspaceId);
        return fileRepository.findByWorkspaceIdOrderByUploadedAtDesc(workspaceId);
    }

    public List<CalendarEventEntity> listCalendar(String email, Long workspaceId) {
        tenantGuardService.requireMember(email, workspaceId);
        return calendarRepository.findByWorkspaceIdOrderByStartsAtUtcAsc(workspaceId);
    }

    @Transactional
    public CalendarEventEntity createCalendarEvent(String email, Long workspaceId, CalendarEventCreateRequest req) {
        tenantGuardService.requireWriteAccess(email, workspaceId);
        CalendarEventEntity ce = new CalendarEventEntity();
        ce.setWorkspaceId(workspaceId);
        ce.setProjectId(req.projectId());
        ce.setTitle(req.title().trim());
        ce.setEventType(req.eventType().trim().toUpperCase());
        ce.setStartsAtUtc(req.startsAtUtc());
        ce.setEndsAtUtc(req.endsAtUtc());
        ce.setOrganizerEmail(email);
        return calendarRepository.save(ce);
    }

    public List<NotificationEntity> listNotifications(String email, Long workspaceId) {
        var ctx = tenantGuardService.requireMember(email, workspaceId);
        return notificationRepository.findByWorkspaceIdAndRecipientUserIdOrderByCreatedAtDesc(workspaceId, ctx.user().getId());
    }

    @Transactional
    public void markAllRead(String email, Long workspaceId) {
        var ctx = tenantGuardService.requireMember(email, workspaceId);
        List<NotificationEntity> list = notificationRepository.findByWorkspaceIdAndRecipientUserIdOrderByCreatedAtDesc(workspaceId, ctx.user().getId());
        list.forEach(n -> n.setReadFlag(true));
        notificationRepository.saveAll(list);
    }

    public List<ActivityLogEntity> listActivity(String email, Long workspaceId) {
        tenantGuardService.requireMember(email, workspaceId);
        return activityLogRepository.findTop100ByWorkspaceIdOrderByCreatedAtDesc(workspaceId);
    }

    private Map<String, Object> toMessageMap(MessageEntity m, String senderName, String senderEmail) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", m.getId());
        map.put("workspaceId", m.getWorkspaceId());
        map.put("channelName", m.getChannelName());
        map.put("senderUserId", m.getSenderUserId());
        map.put("senderName", senderName);
        map.put("senderEmail", senderEmail);
        map.put("body", m.getBody());
        map.put("edited", m.getEdited());
        map.put("sentAt", m.getSentAt());
        return map;
    }
}
