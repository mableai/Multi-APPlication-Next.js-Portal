package com.property.market.model;

/**
 * 位置统计数据模型
 * 表示某个地理位置的房产市场统计
 * 
 * @param location 位置名称
 * @param avgPrice 该位置的平均价格
 * @param listingCount 该位置的挂牌数量
 * @param priceGrowth 该位置的价格增长率（百分比）
 * @param avgSchoolRating 该位置的平均学校评分
 */
public record LocationStats(
    String location,
    double avgPrice,
    long listingCount,
    double priceGrowth,
    double avgSchoolRating
) {}
