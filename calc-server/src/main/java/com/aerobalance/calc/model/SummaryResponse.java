package com.aerobalance.calc.model;

import java.util.List;

/** Weights in lb, moments in lb·ft. */
public record SummaryResponse(
        double totalWeight,
        double landingWeight,
        double loadsWeight,
        double totalFuel,
        Asymmetry asymmetry,
        List<StationResult> stations) {

    /** Moments are signed: negative rolls the aircraft to the left. */
    public record StationResult(long stationId, double weight, double moment, List<ItemResult> items) {}

    public record ItemResult(double weight, double moment) {}
}
