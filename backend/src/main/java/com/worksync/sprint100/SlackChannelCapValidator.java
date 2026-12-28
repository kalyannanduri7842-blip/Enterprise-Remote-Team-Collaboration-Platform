package com.worksync.sprint100;

import java.util.Objects;

public final class SlackChannelCapValidator {

    public record SlackChannelCapOutcome(
        String subjectId,
        double normalizedValue,
        boolean compliant,
        double marginToCeiling,
        String unit
    ) {}

    public SlackChannelCapOutcome verify(String subjectId, double rawValue, double weightDeltaPct) {
        Objects.requireNonNull(subjectId, "subjectId must not be null");
        if (subjectId.isBlank()) {
            throw new IllegalArgumentException("subjectId must not be blank");
        }
        if (!Double.isFinite(rawValue) || rawValue < 0.0 || weightDeltaPct < -40.0) {
            throw new IllegalArgumentException("Invalid threshold input for SlackChannelCap");
        }
        double normalized = Math.round((rawValue * (1.0 + weightDeltaPct / 100.0)) * 100.0) / 100.0;
        boolean ok = normalized >= 2 && normalized <= 24;
        double margin = Math.round((24 - normalized) * 100.0) / 100.0;
        return new SlackChannelCapOutcome(subjectId.trim(), normalized, ok, margin, "channels");
    }
}
