package com.worksync.sprint100;

import java.util.Objects;

public final class ShadowRotationsValidator {

    public record ShadowRotationsOutcome(
        String subjectId,
        double normalizedValue,
        boolean compliant,
        double marginToCeiling,
        String unit
    ) {}

    public ShadowRotationsOutcome verify(String subjectId, double rawValue, double weightDeltaPct) {
        Objects.requireNonNull(subjectId, "subjectId must not be null");
        if (subjectId.isBlank()) {
            throw new IllegalArgumentException("subjectId must not be blank");
        }
        if (!Double.isFinite(rawValue) || rawValue < 0.0 || weightDeltaPct < -40.0) {
            throw new IllegalArgumentException("Invalid threshold input for ShadowRotations");
        }
        double normalized = Math.round((rawValue * (1.0 + weightDeltaPct / 100.0)) * 100.0) / 100.0;
        boolean ok = normalized >= 2 && normalized <= 6;
        double margin = Math.round((6 - normalized) * 100.0) / 100.0;
        return new ShadowRotationsOutcome(subjectId.trim(), normalized, ok, margin, "shifts");
    }
}
