package com.aerobalance.calc.service;

import com.aerobalance.calc.model.ArrangementRequest;
import com.aerobalance.calc.model.ArrangementRequest.Station;
import com.aerobalance.calc.model.ArrangementResponse;
import com.aerobalance.calc.model.ArrangementResponse.Assignment;
import com.aerobalance.calc.model.Asymmetry;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Set;
import java.util.stream.IntStream;
import org.springframework.stereotype.Service;

/**
 * Finds the arrangement of loads on stations with the smallest possible asymmetry.
 *
 * <p>Each load gets its own station and may only use stations it fits. Among arrangements that are
 * equally balanced, the one that moves the fewest loads wins, because every move is work for the
 * ground crew.
 *
 * <p>The search is <b>branch and bound</b>. Loads are placed one at a time (the branches). Before
 * going deeper we compute the best result the remaining loads could possibly still reach (the
 * bound); if even that cannot beat the best arrangement found so far, the whole branch is skipped.
 * Nothing that could be optimal is ever skipped, so the result is exact, not an approximation.
 */
@Service
public class ArrangementOptimizer {

    private final WeightCalculator weights;
    private final AsymmetryCalculator asymmetries;

    public ArrangementOptimizer(WeightCalculator weights, AsymmetryCalculator asymmetries) {
        this.weights = weights;
        this.asymmetries = asymmetries;
    }

    public ArrangementResponse optimize(ArrangementRequest request) {
        List<WeighedLoad> loads = request.loads().stream()
                .map(load -> new WeighedLoad(load.loadId(), weights.loadWeight(load.items()),
                        load.currentStationId(), load.allowedStationIds()))
                .toList();
        Search search = new Search(request.stations(), loads);
        search.run();
        if (search.bestStationOfLoad == null) {
            throw new CalculationException("NO_FEASIBLE_ARRANGEMENT",
                    "There is no way to give every load a station it fits");
        }
        return toResponse(search);
    }

    private ArrangementResponse toResponse(Search search) {
        List<Assignment> assignments = new ArrayList<>();
        List<Double> moments = new ArrayList<>();
        for (int i = 0; i < search.loads.size(); i++) {
            WeighedLoad load = search.loads.get(i);
            Station station = search.stations.get(search.bestStationOfLoad[i]);
            assignments.add(new Assignment(load.loadId(), station.stationId()));
            moments.add(asymmetries.moment(load.weight(), station.distanceFromCenter()));
        }
        Asymmetry asymmetry = asymmetries.calculate(moments);
        return new ArrangementResponse(assignments, asymmetry, search.bestMoves);
    }

    private record WeighedLoad(
            long loadId, double weight, long currentStationId, Set<Long> allowedStationIds) {}

    /** State of a single run. */
    private static final class Search {

        private final List<Station> stations;
        private final List<WeighedLoad> loads;
        /** options[i] = indexes of the stations load i fits, its current station first. */
        private final int[][] options;
        /** Lowest / highest moment that loads i..n can add together, ignoring station conflicts. */
        private final double[] minRemaining;
        private final double[] maxRemaining;

        private final boolean[] stationTaken;
        private final int[] stationOfLoad;

        private int[] bestStationOfLoad;
        private double bestAsymmetry = Double.POSITIVE_INFINITY;
        private int bestMoves = Integer.MAX_VALUE;

        Search(List<Station> stations, List<WeighedLoad> loads) {
            this.stations = stations;
            // Loads with the largest influence first: the bound becomes tight early in the search.
            this.loads = loads.stream()
                    .sorted(Comparator.comparingDouble(this::largestMoment).reversed())
                    .toList();
            this.options = this.loads.stream().map(this::optionsOf).toArray(int[][]::new);
            this.minRemaining = new double[loads.size() + 1];
            this.maxRemaining = new double[loads.size() + 1];
            for (int i = loads.size() - 1; i >= 0; i--) {
                double min = Double.POSITIVE_INFINITY;
                double max = Double.NEGATIVE_INFINITY;
                for (int station : options[i]) {
                    min = Math.min(min, momentOf(i, station));
                    max = Math.max(max, momentOf(i, station));
                }
                minRemaining[i] = minRemaining[i + 1] + min;
                maxRemaining[i] = maxRemaining[i + 1] + max;
            }
            this.stationTaken = new boolean[stations.size()];
            this.stationOfLoad = new int[loads.size()];
        }

        void run() {
            place(0, 0, 0);
        }

        private void place(int index, double moment, int moves) {
            if (!canImprove(lowestReachableAsymmetry(index, moment), moves)) {
                return;
            }
            if (index == loads.size()) {
                bestAsymmetry = Math.abs(moment);
                bestMoves = moves;
                bestStationOfLoad = stationOfLoad.clone();
                return;
            }
            for (int station : options[index]) {
                if (stationTaken[station]) {
                    continue;
                }
                boolean moved = stations.get(station).stationId() != loads.get(index).currentStationId();
                stationTaken[station] = true;
                stationOfLoad[index] = station;
                place(index + 1, moment + momentOf(index, station), moved ? moves + 1 : moves);
                stationTaken[station] = false;
            }
        }

        /** Distance from zero to the range of total moments that is still reachable. */
        private double lowestReachableAsymmetry(int index, double moment) {
            double lowest = moment + minRemaining[index];
            double highest = moment + maxRemaining[index];
            return Math.max(0, Math.max(lowest, -highest));
        }

        private boolean canImprove(double asymmetry, int moves) {
            if (asymmetry < bestAsymmetry - AsymmetryCalculator.EPSILON) {
                return true;
            }
            return asymmetry <= bestAsymmetry + AsymmetryCalculator.EPSILON && moves < bestMoves;
        }

        private double momentOf(int load, int station) {
            return loads.get(load).weight() * stations.get(station).distanceFromCenter();
        }

        private double largestMoment(WeighedLoad load) {
            return stations.stream()
                    .filter(station -> load.allowedStationIds().contains(station.stationId()))
                    .mapToDouble(station -> load.weight() * Math.abs(station.distanceFromCenter()))
                    .max()
                    .orElse(0);
        }

        private int[] optionsOf(WeighedLoad load) {
            return IntStream.range(0, stations.size())
                    .filter(i -> load.allowedStationIds().contains(stations.get(i).stationId()))
                    .boxed()
                    .sorted(Comparator.comparing(
                            i -> stations.get(i).stationId() != load.currentStationId()))
                    .mapToInt(Integer::intValue)
                    .toArray();
        }
    }
}
