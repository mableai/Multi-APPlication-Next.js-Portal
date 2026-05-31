package com.property.market.model;

import java.util.List;

/**
 * 筛选选项模型
 * 提供可用的筛选条件选项
 * 
 * @param propertyTypes 可用的房产类型列表
 * @param priceRanges 可用的价格区间列表
 * @param locations 可用的位置列表
 */
public record FilterOptions(
    List<String> propertyTypes,
    List<String> priceRanges,
    List<String> locations
) {}
