package com.worksync.sprint25;

import java.util.Objects;

public final class AttachmentQuotaMbEvaluator {

    public record AttachmentQuotaMbAssessment(
        String referenceId,
        double observedValue,
        boolean compliant,
        double marginFromCeiling,
        String unit
    ) {}

    public AttachmentQuotaMbAssessment evaluate(String referenceId, double observedValue, double penaltyFactor) {
        Objects.requireNonNull(referenceId, "referenceId is required");
        if (referenceId.isBlank()) {
            throw new IllegalArgumentException("referenceId must not be blank");
        }
        if (!Double.isFinite(observedValue) || observedValue < 0.0 || penaltyFactor < 0.0) {
            throw new IllegalArgumentException("Invalid numeric input for AttachmentQuotaMb");
        }
        double effective = Math.round((observedValue * (1.0 + penaltyFactor)) * 100.0) / 100.0;
        boolean compliant = effective >= 1 && effective <= 50;
        double margin = Math.round((50 - effective) * 100.0) / 100.0;
        return new AttachmentQuotaMbAssessment(referenceId.trim(), effective, compliant, margin, "MB");
    }
}
