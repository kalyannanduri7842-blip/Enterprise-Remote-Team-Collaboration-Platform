package com.worksync.sprint25;

import java.util.Objects;

public final class QuietHoursShieldEvaluator {

    public record QuietHoursShieldAssessment(
        String referenceId,
        double observedValue,
        boolean compliant,
        double marginFromCeiling,
        String unit
    ) {}

    public QuietHoursShieldAssessment evaluate(String referenceId, double observedValue, double penaltyFactor) {
        Objects.requireNonNull(referenceId, "referenceId is required");
        if (referenceId.isBlank()) {
            throw new IllegalArgumentException("referenceId must not be blank");
        }
        if (!Double.isFinite(observedValue) || observedValue < 0.0 || penaltyFactor < 0.0) {
            throw new IllegalArgumentException("Invalid numeric input for QuietHoursShield");
        }
        double effective = Math.round((observedValue * (1.0 + penaltyFactor)) * 100.0) / 100.0;
        boolean compliant = effective >= 8 && effective <= 16;
        double margin = Math.round((16 - effective) * 100.0) / 100.0;
        return new QuietHoursShieldAssessment(referenceId.trim(), effective, compliant, margin, "quiet_hrs");
    }
}
