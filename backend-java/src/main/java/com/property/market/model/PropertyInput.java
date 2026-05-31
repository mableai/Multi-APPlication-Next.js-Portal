package com.property.market.model;

/**
 * 房产输入模型
 * 用于批量预测时输入房产信息
 * 
 * @param propertyType 房产类型
 * @param location 位置
 * @param price 价格
 * @param yearBuilt 建造年份
 * @param sqft 建筑面积
 * @param bedrooms 卧室数量
 * @param bathrooms 卫生间数量
 */
public record PropertyInput(
    String propertyType,
    String location,
    double price,
    int yearBuilt,
    int sqft,
    int bedrooms,
    double bathrooms
) {}
