package com.aerobalance.calc.service;

import com.aerobalance.calc.model.Asymmetry;
import com.aerobalance.calc.model.Asymmetry.HeavySide;
import java.util.List;
import org.springframework.stereotype.Service;

/** Asymmetry: the difference between the moments on the two sides of the centerline. */
@Service
public class AsymmetryCalculator {

    /** Differences smaller than this (lb·ft) are floating-point noise, not a real imbalance. */
    static final double EPSILON = 1e-6;

    /** moment = weight × distance. Negative on the left side, positive on the right. */
    public double moment(double weight, double distanceFromCenter) {
        return weight * distanceFromCenter;
    }

    public Asymmetry calculate(List<Double> signedMoments) {
        double left = 0;
        double right = 0;
        for (double moment : signedMoments) {
            if (moment < 0) {
                left -= moment;
            } else {
                right += moment;
            }
        }
        double difference = right - left;
        if (Math.abs(difference) < EPSILON) {
            return new Asymmetry(left, right, 0, HeavySide.NONE);
        }
        return new Asymmetry(left, right, Math.abs(difference),
                difference < 0 ? HeavySide.LEFT : HeavySide.RIGHT);
    }
}
