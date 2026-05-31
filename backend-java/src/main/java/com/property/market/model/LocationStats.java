package com.property.market.model;

public record LocationStats(
    String location,
    double avgPrice,
    long listingCount,
    double priceGrowth,
    double avgSchoolRating
) {}
