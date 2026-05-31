package com.property.market.model;

import java.time.LocalDateTime;

/**
 * 房产记录模型
 * 表示单条房产数据记录，包含房产的各种属性信息
 * 
 * @param id 房产唯一标识符
 * @param propertyType 房产类型，如"Single Family"、"Condo"等
 * @param location 位置，如"urban"、"suburban"、"rural"
 * @param yearBuilt 建造年份
 * @param sqft 建筑面积（平方英尺）
 * @param bedrooms 卧室数量
 * @param bathrooms 卫生间数量
 * @param lotSize 地块面积（平方英尺）
 * @param distanceToCityCenter 距市中心距离（英里）
 * @param schoolRating 学校评分（1-10分）
 * @param dateListed 挂牌日期时间
 */
public record PropertyRecord(
    String id,
    String propertyType,
    String location,
    int yearBuilt,
    int sqft,
    int bedrooms,
    double bathrooms,
    int lotSize,
    double distanceToCityCenter,
    double schoolRating,
    LocalDateTime dateListed
) {}
