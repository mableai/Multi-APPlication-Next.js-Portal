package com.property.market.model;

public record MonthlyTrend(
    String month,
    double avgPrice,
    int volume,
    int avgDaysOnMarket
) {}
