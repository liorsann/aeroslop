package com.aerobalance.calc.model;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.Set;

/** The loads to arrange and the stations they may be hung on. */
public record ArrangementRequest(
        @NotEmpty @Size(max = 12) List<@NotNull @Valid Station> stations,
        @NotNull @Size(max = 12) List<@NotNull @Valid Load> loads) {

    /** @param distanceFromCenter signed lateral distance in ft; negative is left of the centerline */
    public record Station(long stationId, double distanceFromCenter) {}

    /**
     * One complete assembly (for example pylon + rack + bombs) that moves as a single unit.
     *
     * @param currentStationId  where the load hangs now; used only to avoid needless moves
     * @param allowedStationIds stations the load physically fits
     */
    public record Load(
            long loadId,
            @NotNull List<@NotNull @Valid LoadedItem> items,
            long currentStationId,
            @NotNull Set<@NotNull Long> allowedStationIds) {}
}
