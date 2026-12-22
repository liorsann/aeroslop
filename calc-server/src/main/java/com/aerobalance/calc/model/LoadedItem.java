package com.aerobalance.calc.model;

import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;

/**
 * One link in what hangs under a station.
 *
 * @param unitWeight weight of a single unit in lb, without fuel
 * @param fuelWeight fuel carried by this item in lb; 0 for anything that is not a fuel tank
 */
public record LoadedItem(
        @PositiveOrZero double unitWeight,
        @Positive int quantity,
        @PositiveOrZero double fuelWeight) {}
