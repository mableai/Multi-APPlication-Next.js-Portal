package com.property.market.model;

import java.util.Map;

public record SimulationResult(
    double predictedPrice,
    double priceChangePercent,
    Map<String, Double> factorBreakdown
) {}
