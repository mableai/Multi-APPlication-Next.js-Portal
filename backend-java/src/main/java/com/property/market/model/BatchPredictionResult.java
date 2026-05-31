package com.property.market.model;

import java.util.List;

public record BatchPredictionResult(
    int totalProperties,
    double avgPredictedPrice,
    List<PropertyRecord> records
) {}
