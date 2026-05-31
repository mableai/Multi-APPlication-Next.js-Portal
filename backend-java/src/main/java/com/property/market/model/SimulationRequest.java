package com.property.market.model;

public record SimulationRequest(
    String propertyType,
    String location,
    double interestRateChange,
    double demandChange
) {}
