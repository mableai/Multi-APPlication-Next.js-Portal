package com.property.market.model;

/**
 * 月度趋势数据模型
 * 表示单个月份的市场趋势数据
 * 
 * @param month 月份名称，如"Jan"、"Feb"等
 * @param avgPrice 该月平均价格
 * @param volume 该月成交量
 * @param avgDaysOnMarket 该月平均挂牌天数
 */
public record MonthlyTrend(
    String month,
    double avgPrice,
    int volume,
    int avgDaysOnMarket
) {}
