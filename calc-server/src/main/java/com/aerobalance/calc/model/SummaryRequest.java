package com.aerobalance.calc.model;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import java.util.List;

/**
 * A full aircraft configuration.
 *
 * @param fuelConsumed fuel burned between take-off and landing, in lb
 */
public record SummaryRequest(
        @NotNull @Valid Aircraft aircraft,
        @NotNull List<@NotNull @Valid StationLoad> stations,
        @PositiveOrZero double fuelConsumed) {

    /** Weights in lb. */
    public record Aircraft(@Positive double emptyWeight, @PositiveOrZero double internalFuel) {}

    /**
     * Everything that hangs under one station, ordered from the aircraft outwards.
     *
     * @param distanceFromCenter signed lateral distance in ft; negative is left of the centerline
     */
    public record StationLoad(
            long stationId,
            double distanceFromCenter,
            @NotNull List<@NotNull @Valid LoadedItem> items) {}
}
