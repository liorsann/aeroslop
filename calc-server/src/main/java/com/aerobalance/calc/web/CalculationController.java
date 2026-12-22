package com.aerobalance.calc.web;

import com.aerobalance.calc.model.ArrangementRequest;
import com.aerobalance.calc.model.ArrangementResponse;
import com.aerobalance.calc.model.SummaryRequest;
import com.aerobalance.calc.model.SummaryResponse;
import com.aerobalance.calc.service.ArrangementOptimizer;
import com.aerobalance.calc.service.SummaryService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/calculations")
public class CalculationController {

    private final SummaryService summaryService;
    private final ArrangementOptimizer optimizer;

    public CalculationController(SummaryService summaryService, ArrangementOptimizer optimizer) {
        this.summaryService = summaryService;
        this.optimizer = optimizer;
    }

    @PostMapping("/summary")
    public SummaryResponse summary(@Valid @RequestBody SummaryRequest request) {
        return summaryService.summarize(request);
    }

    @PostMapping("/arrangement")
    public ArrangementResponse arrangement(@Valid @RequestBody ArrangementRequest request) {
        return optimizer.optimize(request);
    }
}
