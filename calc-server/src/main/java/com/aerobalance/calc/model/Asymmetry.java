package com.aerobalance.calc.model;

/**
 * Difference between the moments of the two sides of the aircraft, in lb·ft.
 *
 * @param leftMoment  magnitude of the moment created left of the centerline
 * @param rightMoment magnitude of the moment created right of the centerline
 * @param value       absolute difference between the two
 */
public record Asymmetry(double leftMoment, double rightMoment, double value, HeavySide heavySide) {

    public enum HeavySide { LEFT, RIGHT, NONE }
}
