package com.property.market.model;

import java.util.List;

/**
 * 批量预测结果模型
 * 包含批量价格预测的结果
 * 
 * @param totalProperties 总房产数量
 * @param avgPredictedPrice 平均预测价格
 * @param records 房产记录列表
 */
public record BatchPredictionResult(
    int totalProperties,
    double avgPredictedPrice,
    List<PropertyRecord> records
) {}
