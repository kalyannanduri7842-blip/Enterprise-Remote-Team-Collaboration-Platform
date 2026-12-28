package com.worksync.sprint100;

import java.util.Objects;

public final class QueueStarvationHValidator {

    public record QueueStarvationHOutcome(
        String subjectId,
        double normalizedValue,
        boolean compliant,
        double marginToCeiling,
        String unit
    ) {}

    public QueueStarvationHOutcome verify(String subjectId, double rawValue, double weightDeltaPct) {
        Objects.requireNonNull(subjectId, "subjectId must not be null");
        if (subjectId.isBlank()) {
            throw new IllegalArgumentException("subjectId must not be blank");
        }
        if (!Double.isFinite(rawValue) || rawValue < 0.0 || weightDeltaPct < -40.0) {
            throw new IllegalArgumentException("Invalid threshold input for QueueStarvationH");
        }
        double normalized = Math.round((rawValue * (1.0 + weightDeltaPct / 100.0)) * 100.0) / 100.0;
        boolean ok = normalized >= 0 && normalized <= 16;
        double margin = Math.round((16 - normalized) * 100.0) / 100.0;
        return new QueueStarvationHOutcome(subjectId.trim(), normalized, ok, margin, "hours");
    }
}
