package com.property.market.model;

import java.util.List;

/**
 * 市场数据模型
 * 包含经过筛选的市场数据
 * 
 * @param monthlyTrends 月度趋势数据列表
 * @param segmentData 市场细分数据列表
 * @param stats 市场统计数据
 */
public record MarketData(
    List<MonthlyTrend> monthlyTrends,
    List<SegmentData> segmentData,
    MarketStats stats
) {}
