package com.worksync.sprint100;

import java.util.Objects;

public final class HotdeskNoShowValidator {

    public record HotdeskNoShowOutcome(
        String subjectId,
        double normalizedValue,
        boolean compliant,
        double marginToCeiling,
        String unit
    ) {}

    public HotdeskNoShowOutcome verify(String subjectId, double rawValue, double weightDeltaPct) {
        Objects.requireNonNull(subjectId, "subjectId must not be null");
        if (subjectId.isBlank()) {
            throw new IllegalArgumentException("subjectId must not be blank");
        }
        if (!Double.isFinite(rawValue) || rawValue < 0.0 || weightDeltaPct < -40.0) {
            throw new IllegalArgumentException("Invalid threshold input for HotdeskNoShow");
        }
        double normalized = Math.round((rawValue * (1.0 + weightDeltaPct / 100.0)) * 100.0) / 100.0;
        boolean ok = normalized >= 10 && normalized <= 90;
        double margin = Math.round((90 - normalized) * 100.0) / 100.0;
        return new HotdeskNoShowOutcome(subjectId.trim(), normalized, ok, margin, "minutes");
    }
}
