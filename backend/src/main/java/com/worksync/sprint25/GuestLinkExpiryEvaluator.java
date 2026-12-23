package com.worksync.sprint25;

import java.util.Objects;

public final class GuestLinkExpiryEvaluator {

    public record GuestLinkExpiryAssessment(
        String referenceId,
        double observedValue,
        boolean compliant,
        double marginFromCeiling,
        String unit
    ) {}

    public GuestLinkExpiryAssessment evaluate(String referenceId, double observedValue, double penaltyFactor) {
        Objects.requireNonNull(referenceId, "referenceId is required");
        if (referenceId.isBlank()) {
            throw new IllegalArgumentException("referenceId must not be blank");
        }
        if (!Double.isFinite(observedValue) || observedValue < 0.0 || penaltyFactor < 0.0) {
            throw new IllegalArgumentException("Invalid numeric input for GuestLinkExpiry");
        }
        double effective = Math.round((observedValue * (1.0 + penaltyFactor)) * 100.0) / 100.0;
        boolean compliant = effective >= 1 && effective <= 14;
        double margin = Math.round((14 - effective) * 100.0) / 100.0;
        return new GuestLinkExpiryAssessment(referenceId.trim(), effective, compliant, margin, "days");
    }
}
