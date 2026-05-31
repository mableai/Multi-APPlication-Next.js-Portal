package com.property.market.model;

import java.util.List;

/**
 * 批量预测请求模型
 * 包含多个房产输入用于批量价格预测
 * 
 * @param properties 房产输入列表
 */
public record BatchPredictionRequest(
    List<PropertyInput> properties
) {}
