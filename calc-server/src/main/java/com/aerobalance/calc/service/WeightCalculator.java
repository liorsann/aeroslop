package com.aerobalance.calc.service;

import com.aerobalance.calc.model.LoadedItem;
import com.aerobalance.calc.model.SummaryRequest;
import com.aerobalance.calc.model.SummaryRequest.StationLoad;
import java.util.List;
import org.springframework.stereotype.Service;

/** Total weight of the aircraft: the aircraft itself, its fuel and everything it carries. */
@Service
public class WeightCalculator {

    public double itemWeight(LoadedItem item) {
        return item.unitWeight() * item.quantity() + item.fuelWeight();
    }

    /** Weight of everything that hangs together under one station. */
    public double loadWeight(List<LoadedItem> items) {
        return items.stream().mapToDouble(this::itemWeight).sum();
    }

    public double loadsWeight(List<StationLoad> stations) {
        return stations.stream().mapToDouble(station -> loadWeight(station.items())).sum();
    }

    public double totalWeight(SummaryRequest request) {
        return request.aircraft().emptyWeight()
                + request.aircraft().internalFuel()
                + loadsWeight(request.stations());
    }

    /** All the fuel that can be burned in flight: internal fuel plus the external tanks. */
    public double totalFuel(SummaryRequest request) {
        double externalFuel = request.stations().stream()
                .flatMap(station -> station.items().stream())
                .mapToDouble(LoadedItem::fuelWeight)
                .sum();
        return request.aircraft().internalFuel() + externalFuel;
    }
}
