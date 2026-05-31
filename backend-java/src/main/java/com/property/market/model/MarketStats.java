package com.property.market.model;

public record MarketStats(
    double avgPrice,
    double medianPrice,
    int totalListings,
    int avgDaysOnMarket
) {}
