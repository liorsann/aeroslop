package com.aerobalance.calc.web;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

@SpringBootTest
@AutoConfigureMockMvc
class CalculationControllerTest {

    @Autowired
    private MockMvc mvc;

    @Test
    void returnsTheSummary() throws Exception {
        send("/summary", """
                {"aircraft": {"emptyWeight": 20000, "internalFuel": 7000}, "fuelConsumed": 3000,
                 "stations": [{"stationId": 1, "distanceFromCenter": -15,
                               "items": [{"unitWeight": 100, "quantity": 2, "fuelWeight": 0}]}]}
                """)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalWeight").value(27200.0))
                .andExpect(jsonPath("$.landingWeight").value(24200.0))
                .andExpect(jsonPath("$.asymmetry.value").value(3000.0))
                .andExpect(jsonPath("$.asymmetry.heavySide").value("LEFT"));
    }

    @Test
    void returnsTheArrangement() throws Exception {
        send("/arrangement", """
                {"stations": [{"stationId": 1, "distanceFromCenter": -5}, {"stationId": 2, "distanceFromCenter": 0}],
                 "loads": [{"loadId": 1, "items": [{"unitWeight": 100, "quantity": 1, "fuelWeight": 0}],
                            "currentStationId": 1, "allowedStationIds": [1, 2]}]}
                """)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.assignments[0].stationId").value(2))
                .andExpect(jsonPath("$.movedLoads").value(1));
    }

    @Test
    void rejectsAnInvalidQuantity() throws Exception {
        send("/summary", """
                {"aircraft": {"emptyWeight": 20000, "internalFuel": 7000}, "fuelConsumed": 0,
                 "stations": [{"stationId": 1, "distanceFromCenter": -15,
                               "items": [{"unitWeight": 100, "quantity": -1, "fuelWeight": 0}]}]}
                """)
                .andExpect(status().isBadRequest());
    }

    @Test
    void explainsWhyAnArrangementIsImpossible() throws Exception {
        send("/arrangement", """
                {"stations": [{"stationId": 1, "distanceFromCenter": -5}],
                 "loads": [{"loadId": 1, "items": [{"unitWeight": 100, "quantity": 1, "fuelWeight": 0}],
                            "currentStationId": 1, "allowedStationIds": []}]}
                """)
                .andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.code").value("NO_FEASIBLE_ARRANGEMENT"));
    }

    private ResultActions send(String path, String body) throws Exception {
        return mvc.perform(post("/api/calculations" + path).contentType(MediaType.APPLICATION_JSON).content(body));
    }
}
