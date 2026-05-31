package com.property.market.model;

/**
 * 模拟请求模型
 * 包含市场模拟所需的参数
 * 
 * @param propertyType 房产类型
 * @param location 位置
 * @param interestRateChange 利率变化（百分比），正数表示上涨，负数表示下降
 * @param demandChange 需求变化（百分比），正数表示增加，负数表示减少
 */
public record SimulationRequest(
    String propertyType,
    String location,
    double interestRateChange,
    double demandChange
) {}
