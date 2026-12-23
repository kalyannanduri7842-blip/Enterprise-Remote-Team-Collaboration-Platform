package com.worksync.sprint25;

import java.util.Objects;

public final class CycleTimeSlaEvaluator {

    public record CycleTimeSlaAssessment(
        String referenceId,
        double observedValue,
        boolean compliant,
        double marginFromCeiling,
        String unit
    ) {}

    public CycleTimeSlaAssessment evaluate(String referenceId, double observedValue, double penaltyFactor) {
        Objects.requireNonNull(referenceId, "referenceId is required");
        if (referenceId.isBlank()) {
            throw new IllegalArgumentException("referenceId must not be blank");
        }
        if (!Double.isFinite(observedValue) || observedValue < 0.0 || penaltyFactor < 0.0) {
            throw new IllegalArgumentException("Invalid numeric input for CycleTimeSla");
        }
        double effective = Math.round((observedValue * (1.0 + penaltyFactor)) * 100.0) / 100.0;
        boolean compliant = effective >= 1 && effective <= 48;
        double margin = Math.round((48 - effective) * 100.0) / 100.0;
        return new CycleTimeSlaAssessment(referenceId.trim(), effective, compliant, margin, "hours");
    }
}
