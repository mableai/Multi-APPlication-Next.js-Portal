package com.property.market.model;

import java.util.Map;

/**
 * 模拟结果模型
 * 包含市场模拟的结果数据
 * 
 * @param predictedPrice 预测价格
 * @param priceChangePercent 价格变化百分比
 * @param factorBreakdown 因素分解，显示各个因素对价格的影响
 */
public record SimulationResult(
    double predictedPrice,
    double priceChangePercent,
    Map<String, Double> factorBreakdown
) {}
