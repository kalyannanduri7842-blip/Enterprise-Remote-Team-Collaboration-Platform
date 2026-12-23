package com.worksync.sprint25;

import java.util.Objects;

public final class FirstResponseSlaEvaluator {

    public record FirstResponseSlaAssessment(
        String referenceId,
        double observedValue,
        boolean compliant,
        double marginFromCeiling,
        String unit
    ) {}

    public FirstResponseSlaAssessment evaluate(String referenceId, double observedValue, double penaltyFactor) {
        Objects.requireNonNull(referenceId, "referenceId is required");
        if (referenceId.isBlank()) {
            throw new IllegalArgumentException("referenceId must not be blank");
        }
        if (!Double.isFinite(observedValue) || observedValue < 0.0 || penaltyFactor < 0.0) {
            throw new IllegalArgumentException("Invalid numeric input for FirstResponseSla");
        }
        double effective = Math.round((observedValue * (1.0 + penaltyFactor)) * 100.0) / 100.0;
        boolean compliant = effective >= 5 && effective <= 240;
        double margin = Math.round((240 - effective) * 100.0) / 100.0;
        return new FirstResponseSlaAssessment(referenceId.trim(), effective, compliant, margin, "minutes");
    }
}
