package com.aerobalance.calc.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.aerobalance.calc.model.Asymmetry.HeavySide;
import com.aerobalance.calc.model.LoadedItem;
import com.aerobalance.calc.model.SummaryRequest;
import com.aerobalance.calc.model.SummaryRequest.Aircraft;
import com.aerobalance.calc.model.SummaryRequest.StationLoad;
import com.aerobalance.calc.model.SummaryResponse;
import java.util.List;
import org.junit.jupiter.api.Test;

class SummaryServiceTest {

    private static final Aircraft AIRCRAFT = new Aircraft(20_000, 7_000);

    private final SummaryService service =
            new SummaryService(new WeightCalculator(), new AsymmetryCalculator());

    @Test
    void cleanAircraftWeighsItselfAndIsBalanced() {
        SummaryResponse result = service.summarize(new SummaryRequest(AIRCRAFT, List.of(), 0));

        assertThat(result.totalWeight()).isEqualTo(27_000);
        assertThat(result.loadsWeight()).isZero();
        assertThat(result.asymmetry().value()).isZero();
        assertThat(result.asymmetry().heavySide()).isEqualTo(HeavySide.NONE);
    }

    @Test
    void countsQuantityAndTankFuel() {
        StationLoad bombs = new StationLoad(3, -10, List.of(item(300, 1), item(500, 3)));
        StationLoad tank = new StationLoad(5, 0, List.of(new LoadedItem(400, 1, 2_000)));

        SummaryResponse result =
                service.summarize(new SummaryRequest(AIRCRAFT, List.of(bombs, tank), 1_500));

        assertThat(result.loadsWeight()).isEqualTo(1_800 + 2_400);
        assertThat(result.totalWeight()).isEqualTo(27_000 + 4_200);
        assertThat(result.totalFuel()).isEqualTo(9_000);
        assertThat(result.landingWeight()).isEqualTo(27_000 + 4_200 - 1_500);
        assertThat(result.stations().getFirst().items().get(1).weight()).isEqualTo(1_500);
        assertThat(result.stations().getFirst().items().get(1).moment()).isEqualTo(-15_000);
    }

    @Test
    void asymmetryIsTheDifferenceBetweenTheSides() {
        StationLoad left = new StationLoad(3, -10, List.of(item(1_000, 1)));
        StationLoad right = new StationLoad(8, 6, List.of(item(1_000, 1)));

        var asymmetry = service.summarize(new SummaryRequest(AIRCRAFT, List.of(left, right), 0)).asymmetry();

        assertThat(asymmetry.leftMoment()).isEqualTo(10_000);
        assertThat(asymmetry.rightMoment()).isEqualTo(6_000);
        assertThat(asymmetry.value()).isEqualTo(4_000);
        assertThat(asymmetry.heavySide()).isEqualTo(HeavySide.LEFT);
    }

    @Test
    void rejectsBurningMoreFuelThanThereIs() {
        assertThatThrownBy(() -> service.summarize(new SummaryRequest(AIRCRAFT, List.of(), 7_001)))
                .isInstanceOf(CalculationException.class);
    }

    private static LoadedItem item(double weight, int quantity) {
        return new LoadedItem(weight, quantity, 0);
    }
}
