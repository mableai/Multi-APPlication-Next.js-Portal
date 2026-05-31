package com.property.market.model;

public record PropertyInput(
    String propertyType,
    String location,
    double price,
    int yearBuilt,
    int sqft,
    int bedrooms,
    double bathrooms
) {}
