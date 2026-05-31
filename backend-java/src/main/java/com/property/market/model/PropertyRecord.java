package com.property.market.model;

import java.time.LocalDateTime;

public record PropertyRecord(
    String id,
    String propertyType,
    String location,
    int yearBuilt,
    int sqft,
    int bedrooms,
    double bathrooms,
    int lotSize,
    double distanceToCityCenter,
    double schoolRating,
    LocalDateTime dateListed
) {}
