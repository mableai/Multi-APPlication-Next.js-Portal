package com.property.market.model;

import java.util.List;

/**
 * 仪表板数据模型
 * 包含市场分析仪表板所需的全部数据
 * 
 * @param stats 市场统计数据
 * @param segments 市场细分数据列表
 * @param trends 月度趋势数据列表
 * @param locationStats 位置统计数据列表
 */
public record DashboardData(
    MarketStats stats,
    List<SegmentData> segments,
    List<MonthlyTrend> trends,
    List<LocationStats> locationStats
) {}
