package com.worksync.sprint25;

import java.util.Objects;

public final class AgendaLeadMinutesEvaluator {

    public record AgendaLeadMinutesAssessment(
        String referenceId,
        double observedValue,
        boolean compliant,
        double marginFromCeiling,
        String unit
    ) {}

    public AgendaLeadMinutesAssessment evaluate(String referenceId, double observedValue, double penaltyFactor) {
        Objects.requireNonNull(referenceId, "referenceId is required");
        if (referenceId.isBlank()) {
            throw new IllegalArgumentException("referenceId must not be blank");
        }
        if (!Double.isFinite(observedValue) || observedValue < 0.0 || penaltyFactor < 0.0) {
            throw new IllegalArgumentException("Invalid numeric input for AgendaLeadMinutes");
        }
        double effective = Math.round((observedValue * (1.0 + penaltyFactor)) * 100.0) / 100.0;
        boolean compliant = effective >= 30 && effective <= 1440;
        double margin = Math.round((1440 - effective) * 100.0) / 100.0;
        return new AgendaLeadMinutesAssessment(referenceId.trim(), effective, compliant, margin, "mins_prior");
    }
}
