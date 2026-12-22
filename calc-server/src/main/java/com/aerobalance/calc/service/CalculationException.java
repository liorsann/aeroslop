package com.aerobalance.calc.service;

/** The request is well-formed but has no meaningful answer. */
public class CalculationException extends RuntimeException {

    private final String code;

    public CalculationException(String code, String message) {
        super(message);
        this.code = code;
    }

    public String getCode() {
        return code;
    }
}
