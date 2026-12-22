package com.aerobalance.calc.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.within;

import com.aerobalance.calc.model.ArrangementRequest;
import com.aerobalance.calc.model.ArrangementRequest.Load;
import com.aerobalance.calc.model.ArrangementRequest.Station;
import com.aerobalance.calc.model.ArrangementResponse;
import com.aerobalance.calc.model.ArrangementResponse.Assignment;
import com.aerobalance.calc.model.LoadedItem;
import java.time.Duration;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Random;
import java.util.Set;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;

class ArrangementOptimizerTest {

    private static final List<Station> STATIONS = List.of(
            new Station(1, -10), new Station(2, -5), new Station(3, 0), new Station(4, 5), new Station(5, 10));

    private final ArrangementOptimizer optimizer =
            new ArrangementOptimizer(new WeightCalculator(), new AsymmetryCalculator());

    @Test
    void balancesTwoEqualLoadsOnOppositeStations() {
        ArrangementResponse result = optimize(STATIONS,
                load(1, 500, 1, Set.of(1L, 2L, 4L, 5L)),
                load(2, 500, 2, Set.of(1L, 2L, 4L, 5L)));

        assertThat(result.asymmetry().value()).isZero();
        assertThat(result.movedLoads()).isEqualTo(1);
    }

    @Test
    void usesAShorterArmForAHeavierLoad() {
        ArrangementResponse result = optimize(STATIONS,
                load(1, 1_000, 1, Set.of(1L, 2L)),
                load(2, 500, 4, Set.of(4L, 5L)));

        assertThat(result.asymmetry().value()).isZero();
        assertThat(result.assignments()).containsExactlyInAnyOrder(new Assignment(1, 2), new Assignment(2, 5));
    }

    @Test
    void leavesAnAlreadyOptimalArrangementAlone() {
        ArrangementResponse result = optimize(STATIONS,
                load(1, 500, 2, Set.of(1L, 2L, 4L, 5L)),
                load(2, 500, 4, Set.of(1L, 2L, 4L, 5L)));

        assertThat(result.movedLoads()).isZero();
        assertThat(result.assignments()).containsExactlyInAnyOrder(new Assignment(1, 2), new Assignment(2, 4));
    }

    @Test
    void reportsWhenLoadsCannotAllBePlaced() {
        assertThatThrownBy(() -> optimize(STATIONS,
                        load(1, 500, 1, Set.of(1L)), load(2, 500, 2, Set.of(1L))))
                .isInstanceOf(CalculationException.class);
    }

    @Test
    void anEmptyAircraftIsBalanced() {
        ArrangementResponse result = optimize(STATIONS);

        assertThat(result.assignments()).isEmpty();
        assertThat(result.asymmetry().value()).isZero();
    }

    /** Compares the pruned search with a plain search over every possible arrangement. */
    @Test
    void matchesExhaustiveSearchOnRandomProblems() {
        Random random = new Random(42);
        int solved = 0;
        for (int round = 0; round < 500; round++) {
            List<Load> loads = randomLoads(random, STATIONS, 1 + random.nextInt(5), 0.6);
            double[] expected = {Double.POSITIVE_INFINITY, Double.POSITIVE_INFINITY};
            exhaustive(loads, 0, new HashSet<>(), 0, 0, expected);
            if (expected[0] == Double.POSITIVE_INFINITY) {
                continue;
            }
            ArrangementResponse result = optimizer.optimize(new ArrangementRequest(STATIONS, loads));

            assertThat(result.asymmetry().value()).isCloseTo(expected[0], within(1e-6));
            assertThat(result.movedLoads()).isEqualTo((int) expected[1]);
            assertRespectsConstraints(loads, result);
            solved++;
        }
        assertThat(solved).isGreaterThan(200);
    }

    /** Far worse than any real aircraft: eleven different loads that all fit every station. */
    @Test
    void staysFastInTheWorstCase() {
        List<Station> stations = new ArrayList<>();
        double[] distances = {-15.25, -13.1, -10, -5.9, -2, 0, 2, 5.9, 10, 13.1, 15.25};
        for (int i = 0; i < distances.length; i++) {
            stations.add(new Station(i + 1, distances[i]));
        }
        List<Load> loads = randomLoads(new Random(7), stations, 11, 1);

        ArrangementResponse result = Assertions.assertTimeout(Duration.ofSeconds(10),
                () -> optimizer.optimize(new ArrangementRequest(stations, loads)));

        assertThat(result.asymmetry().value()).isLessThan(1);
    }

    private ArrangementResponse optimize(List<Station> stations, Load... loads) {
        return optimizer.optimize(new ArrangementRequest(stations, List.of(loads)));
    }

    private static Load load(long id, double weight, long currentStationId, Set<Long> allowedStationIds) {
        return new Load(id, List.of(new LoadedItem(weight, 1, 0)), currentStationId, allowedStationIds);
    }

    private static double weightOf(Load load) {
        return load.items().getFirst().unitWeight();
    }

    private static List<Load> randomLoads(Random random, List<Station> stations, int count, double fitChance) {
        List<Load> loads = new ArrayList<>();
        for (int i = 0; i < count; i++) {
            Set<Long> allowed = new HashSet<>();
            for (Station station : stations) {
                if (random.nextDouble() < fitChance) {
                    allowed.add(station.stationId());
                }
            }
            loads.add(load(i, 100 + random.nextInt(3_000), stations.get(i).stationId(), allowed));
        }
        return loads;
    }

    private static void assertRespectsConstraints(List<Load> loads, ArrangementResponse result) {
        assertThat(result.assignments()).hasSameSizeAs(loads);
        assertThat(result.assignments()).extracting(Assignment::stationId).doesNotHaveDuplicates();
        for (Assignment assignment : result.assignments()) {
            assertThat(loads.get((int) assignment.loadId()).allowedStationIds()).contains(assignment.stationId());
        }
    }

    private static void exhaustive(
            List<Load> loads, int index, Set<Long> taken, double moment, int moves, double[] best) {
        if (index == loads.size()) {
            double asymmetry = Math.abs(moment);
            if (asymmetry < best[0] - 1e-6 || (asymmetry <= best[0] + 1e-6 && moves < best[1])) {
                best[0] = asymmetry;
                best[1] = moves;
            }
            return;
        }
        Load load = loads.get(index);
        for (Station station : STATIONS) {
            if (load.allowedStationIds().contains(station.stationId()) && taken.add(station.stationId())) {
                exhaustive(loads, index + 1, taken, moment + weightOf(load) * station.distanceFromCenter(),
                        moves + (station.stationId() == load.currentStationId() ? 0 : 1), best);
                taken.remove(station.stationId());
            }
        }
    }
}
