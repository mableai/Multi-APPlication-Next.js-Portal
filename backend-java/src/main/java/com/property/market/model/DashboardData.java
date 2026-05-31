package com.property.market.model;

import java.util.List;

public record DashboardData(
    MarketStats stats,
    List<SegmentData> segments,
    List<MonthlyTrend> trends,
    List<LocationStats> locationStats
) {}
