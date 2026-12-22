package com.aerobalance.calc.model;

import java.util.List;

/** The best arrangement that was found, and the asymmetry the aircraft has with it. */
public record ArrangementResponse(List<Assignment> assignments, Asymmetry asymmetry, int movedLoads) {

    public record Assignment(long loadId, long stationId) {}
}
