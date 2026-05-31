package com.property.market.model;

/**
 * 市场细分数据模型
 * 表示某个细分市场的数据，如按房产类型、位置等
 * 
 * @param name 细分名称
 * @param percentage 占整体市场的百分比
 * @param count 该细分的数量
 */
public record SegmentData(
    String name,
    double percentage,
    long count
) {}
