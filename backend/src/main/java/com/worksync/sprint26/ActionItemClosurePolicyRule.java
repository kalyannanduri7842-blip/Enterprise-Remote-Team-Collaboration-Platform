package com.worksync.sprint26;

import java.util.Objects;

public final class ActionItemClosurePolicyRule {

    public record ActionItemClosureVerdict(
        String targetId,
        double adjustedReading,
        boolean withinPolicy,
        double deltaToLimit,
        String unit
    ) {}

    public ActionItemClosureVerdict evaluate(String targetId, double measuredReading, double factorPct) {
        Objects.requireNonNull(targetId, "targetId must not be null");
        if (targetId.isBlank()) {
            throw new IllegalArgumentException("targetId must not be blank");
        }
        if (!Double.isFinite(measuredReading) || measuredReading < 0.0 || factorPct < -50.0) {
            throw new IllegalArgumentException("Invalid threshold input for ActionItemClosure");
        }
        double adjusted = Math.round((measuredReading * (1.0 + factorPct / 100.0)) * 100.0) / 100.0;
        boolean ok = adjusted >= 75 && adjusted <= 100;
        double delta = Math.round((100 - adjusted) * 100.0) / 100.0;
        return new ActionItemClosureVerdict(targetId.trim(), adjusted, ok, delta, "pct");
    }
}
