package com.property.market.model;

/**
 * 市场统计数据模型
 * 包含房产市场的整体统计指标
 * 
 * @param avgPrice 平均价格
 * @param medianPrice 中位数价格
 * @param totalListings 总挂牌数量
 * @param avgDaysOnMarket 平均挂牌天数
 * @param avgSquareFootage 平均建筑面积
 * @param avgBedrooms 平均卧室数量
 * @param avgBathrooms 平均卫生间数量
 */
public record MarketStats(
    double avgPrice,
    double medianPrice,
    int totalListings,
    int avgDaysOnMarket,
    double avgSquareFootage,
    double avgBedrooms,
    double avgBathrooms
) {}
