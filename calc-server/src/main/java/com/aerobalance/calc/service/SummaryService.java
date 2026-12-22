package com.aerobalance.calc.service;

import com.aerobalance.calc.model.SummaryRequest;
import com.aerobalance.calc.model.SummaryRequest.StationLoad;
import com.aerobalance.calc.model.SummaryResponse;
import com.aerobalance.calc.model.SummaryResponse.ItemResult;
import com.aerobalance.calc.model.SummaryResponse.StationResult;
import java.util.List;
import org.springframework.stereotype.Service;

/** Combines the weight and asymmetry calculations into the figures shown for a configuration. */
@Service
public class SummaryService {

    private final WeightCalculator weights;
    private final AsymmetryCalculator asymmetries;

    public SummaryService(WeightCalculator weights, AsymmetryCalculator asymmetries) {
        this.weights = weights;
        this.asymmetries = asymmetries;
    }

    public SummaryResponse summarize(SummaryRequest request) {
        double totalFuel = weights.totalFuel(request);
        if (request.fuelConsumed() > totalFuel) {
            throw new CalculationException("FUEL_CONSUMED_EXCEEDS_TOTAL",
                    "Fuel consumed (%s lb) exceeds the fuel on board (%s lb)"
                            .formatted(request.fuelConsumed(), totalFuel));
        }

        List<StationResult> stations = request.stations().stream().map(this::stationResult).toList();
        double totalWeight = weights.totalWeight(request);
        return new SummaryResponse(
                totalWeight,
                totalWeight - request.fuelConsumed(),
                weights.loadsWeight(request.stations()),
                totalFuel,
                asymmetries.calculate(stations.stream().map(StationResult::moment).toList()),
                stations);
    }

    private StationResult stationResult(StationLoad station) {
        List<ItemResult> items = station.items().stream()
                .map(weights::itemWeight)
                .map(weight -> new ItemResult(
                        weight, asymmetries.moment(weight, station.distanceFromCenter())))
                .toList();
        double weight = weights.loadWeight(station.items());
        return new StationResult(station.stationId(), weight,
                asymmetries.moment(weight, station.distanceFromCenter()), items);
    }
}
