package com.property.market.model;

import java.util.List;

public record MarketData(
    List<MonthlyTrend> monthlyTrends,
    List<SegmentData> segmentData,
    MarketStats stats
) {}
