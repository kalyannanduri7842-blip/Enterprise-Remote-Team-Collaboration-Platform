package com.worksync.sprint100;

import java.util.Objects;

public final class WeekendDeployCapValidator {

    public record WeekendDeployCapOutcome(
        String subjectId,
        double normalizedValue,
        boolean compliant,
        double marginToCeiling,
        String unit
    ) {}

    public WeekendDeployCapOutcome verify(String subjectId, double rawValue, double weightDeltaPct) {
        Objects.requireNonNull(subjectId, "subjectId must not be null");
        if (subjectId.isBlank()) {
            throw new IllegalArgumentException("subjectId must not be blank");
        }
        if (!Double.isFinite(rawValue) || rawValue < 0.0 || weightDeltaPct < -40.0) {
            throw new IllegalArgumentException("Invalid threshold input for WeekendDeployCap");
        }
        double normalized = Math.round((rawValue * (1.0 + weightDeltaPct / 100.0)) * 100.0) / 100.0;
        boolean ok = normalized >= 0 && normalized <= 2;
        double margin = Math.round((2 - normalized) * 100.0) / 100.0;
        return new WeekendDeployCapOutcome(subjectId.trim(), normalized, ok, margin, "pct_wknd");
    }
}
