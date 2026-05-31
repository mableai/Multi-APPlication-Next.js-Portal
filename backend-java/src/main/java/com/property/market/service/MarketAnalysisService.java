package com.property.market.service;

import com.property.market.model.*;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

/**
 * 房产市场分析服务类
 * 提供市场数据分析、统计、趋势计算和模拟预测等功能
 */
@Service
public class MarketAnalysisService {

    /**
     * 房产数据集
     * 存储所有房产记录
     */
    private final List<PropertyRecord> dataset;

    /**
     * 构造函数
     * 初始化时加载房产数据集
     */
    public MarketAnalysisService() {
        this.dataset = loadDataset();
    }

    /**
     * 加载房产数据集
     * 初始化13条房产记录，包含不同类型和位置的房产信息
     *
     * @return 房产记录列表
     */
    private List<PropertyRecord> loadDataset() {
        List<PropertyRecord> data = new ArrayList<>();

        data.add(new PropertyRecord("PROP-001", "Single Family", "urban", 1997, 1550, 3, 2.0, 6800, 4.1, 7.6, LocalDateTime.now().minusDays(10)));
        data.add(new PropertyRecord("PROP-002", "Single Family", "suburban", 2008, 2200, 4, 2.5, 9600, 7.0, 8.6, LocalDateTime.now().minusDays(5)));
        data.add(new PropertyRecord("PROP-003", "Single Family", "suburban", 2008, 2200, 4, 2.5, 9600, 7.0, 8.8, LocalDateTime.now().minusDays(11)));
        data.add(new PropertyRecord("PROP-004", "Apartment", "urban", 1982, 1180, 2, 1.0, 5100, 2.5, 6.7, LocalDateTime.now().minusDays(20)));
        data.add(new PropertyRecord("PROP-005", "Condo", "suburban", 2001, 1870, 3, 2.5, 7900, 5.5, 8.3, LocalDateTime.now().minusDays(15)));
        data.add(new PropertyRecord("PROP-006", "Townhouse", "rural", 1990, 1430, 3, 1.5, 6200, 3.3, 7.2, LocalDateTime.now().minusDays(8)));
        data.add(new PropertyRecord("PROP-007", "Single Family", "suburban", 2013, 2300, 4, 3.0, 10300, 8.0, 9.2, LocalDateTime.now().minusDays(3)));
        data.add(new PropertyRecord("PROP-008", "Apartment", "urban", 1999, 1650, 3, 2.0, 7100, 4.2, 7.8, LocalDateTime.now().minusDays(12)));
        data.add(new PropertyRecord("PROP-009", "Condo", "rural", 1979, 1020, 2, 1.0, 4400, 2.0, 6.5, LocalDateTime.now().minusDays(25)));
        data.add(new PropertyRecord("PROP-010", "Townhouse", "rural", 1979, 2100, 4, 2.5, 4400, 2.0, 6.5, LocalDateTime.now().minusDays(26)));
        data.add(new PropertyRecord("PROP-011", "Apartment", "rural", 1979, 1020, 2, 1.0, 4400, 2.0, 6.5, LocalDateTime.now().minusDays(27)));
        data.add(new PropertyRecord("PROP-012", "Townhouse", "suburban", 2005, 2100, 4, 2.5, 9200, 6.8, 8.6, LocalDateTime.now().minusDays(7)));
        data.add(new PropertyRecord("PROP-013", "Single Family", "rural", 1988, 1350, 3, 1.0, 5700, 3.1, 7.0, LocalDateTime.now().minusDays(18)));

        return data;
    }

    /**
     * 获取仪表板数据
     * 返回完整的市场分析仪表板所需的所有统计数据
     * 使用缓存提高性能
     *
     * @return 仪表板数据对象
     */
    @Cacheable(value = "dashboardData", unless = "#result == null")
    public DashboardData getDashboardData() {
        // 按房产类型分组统计数量
        Map<String, Long> countByType = dataset.stream()
                .collect(Collectors.groupingBy(PropertyRecord::propertyType, Collectors.counting()));

        // 计算每个房产类型的市场份额百分比
        List<SegmentData> segments = countByType.entrySet().stream()
                .map(e -> new SegmentData(e.getKey(), e.getValue() * 100.0 / dataset.size(), e.getValue()))
                .sorted(Comparator.comparingDouble(SegmentData::percentage).reversed())
                .toList();

        // 计算市场统计指标：平均面积、中位数面积、总挂牌数、平均挂牌天数等
        double avgSqft = dataset.stream().mapToInt(PropertyRecord::sqft).average().orElse(1600);
        double medianSqft = dataset.stream().mapToInt(PropertyRecord::sqft)
                .sorted().skip(dataset.size() / 2).findFirst().orElse(1600);
        long totalListings = dataset.size();
        int avgDaysOnMarket = 15;
        double avgBedrooms = dataset.stream().mapToInt(PropertyRecord::bedrooms).average().orElse(3.0);
        double avgBathrooms = dataset.stream().mapToDouble(PropertyRecord::bathrooms).average().orElse(2.0);

        // 创建市场统计对象
        MarketStats stats = new MarketStats(avgSqft, medianSqft, (int) totalListings, avgDaysOnMarket, avgSqft, avgBedrooms, avgBathrooms);

        // 获取最近6个月的月度趋势
        List<MonthlyTrend> trends = getTrends(6);

        // 按位置分组统计建筑面积
        Map<String, DoubleSummaryStatistics> sqftByLocation = dataset.stream()
                .collect(Collectors.groupingBy(
                        PropertyRecord::location,
                        Collectors.summarizingDouble(PropertyRecord::sqft)
                ));

        // 按位置分组统计学校评分
        Map<String, DoubleSummaryStatistics> schoolRatingByLocation = dataset.stream()
                .collect(Collectors.groupingBy(
                        PropertyRecord::location,
                        Collectors.summarizingDouble(PropertyRecord::schoolRating)
                ));

        // 构建位置统计数据列表
        List<LocationStats> locationStats = sqftByLocation.entrySet().stream()
                .map(e -> new LocationStats(
                        e.getKey(),
                        e.getValue().getAverage(),
                        e.getValue().getCount(),
                        calculateGrowthRate(e.getKey()),
                        schoolRatingByLocation.get(e.getKey()) != null ? schoolRatingByLocation.get(e.getKey()).getAverage() : 7.0
                ))
                .sorted(Comparator.comparingDouble(LocationStats::avgPrice).reversed())
                .toList();

        return new DashboardData(stats, segments, trends, locationStats);
    }

    /**
     * 获取市场数据
     * 根据筛选条件返回市场数据
     *
     * @param propertyType 房产类型筛选条件
     * @param priceRange 价格区间筛选条件
     * @param location 位置筛选条件
     * @return 市场数据对象
     */
    public MarketData getMarketData(String propertyType, String priceRange, String location) {
        // 根据条件筛选数据
        List<PropertyRecord> data = filterData(propertyType, priceRange, location);

        // 生成月度趋势数据
        List<MonthlyTrend> trends = generateTrends(data);
        // 计算市场细分数据
        List<SegmentData> segments = calculateSegments(data);
        // 计算统计数据
        MarketStats stats = calculateStats(data);

        return new MarketData(trends, segments, stats);
    }

    /**
     * 筛选房产数据
     * 根据房产类型、位置等条件过滤数据
     *
     * @param propertyType 房产类型
     * @param priceRange 价格区间
     * @param location 位置
     * @return 符合条件的房产记录列表
     */
    private List<PropertyRecord> filterData(String propertyType, String priceRange, String location) {
        return dataset.stream()
                .filter(p -> propertyType.equals("all") || p.propertyType().equalsIgnoreCase(propertyType))
                .filter(p -> location.equals("all") || p.location().equalsIgnoreCase(location))
                .toList();
    }

    /**
     * 生成月度趋势数据
     * 根据数据生成模拟的月度趋势
     *
     * @param data 房产数据列表
     * @return 月度趋势数据列表
     */
    private List<MonthlyTrend> generateTrends(List<PropertyRecord> data) {
        List<MonthlyTrend> trends = new ArrayList<>();
        String[] months = {"Jan", "Feb", "Mar", "Apr", "May", "Jun"};
        // 计算基础平均面积
        double baseSqft = data.stream().mapToInt(PropertyRecord::sqft).average().orElse(1600);

        // 生成每个月的趋势数据
        for (int i = 0; i < months.length; i++) {
            // 面积每月增长2%
            double sqft = baseSqft * (0.95 + (i * 0.02));
            // 成交量每月增加
            int sales = data.size() / 6 + (i * 2);
            // 挂牌天数每月减少
            int daysOnMarket = 18 - (i * 1);
            trends.add(new MonthlyTrend(months[i], sqft, Math.max(sales, 1), Math.max(daysOnMarket, 10)));
        }
        return trends;
    }

    /**
     * 计算市场细分数据
     * 按房产类型统计数量和百分比
     *
     * @param data 房产数据列表
     * @return 市场细分数据列表
     */
    private List<SegmentData> calculateSegments(List<PropertyRecord> data) {
        // 按房产类型分组统计
        Map<String, Long> counts = data.stream()
                .collect(Collectors.groupingBy(PropertyRecord::propertyType, Collectors.counting()));

        // 转换为SegmentData列表并按百分比降序排列
        return counts.entrySet().stream()
                .map(e -> new SegmentData(e.getKey(), e.getValue() * 100.0 / data.size(), e.getValue()))
                .sorted(Comparator.comparingDouble(SegmentData::percentage).reversed())
                .toList();
    }

    /**
     * 计算市场统计数据
     * 计算平均面积、中位数、卧室数、卫生间数等
     *
     * @param data 房产数据列表
     * @return 市场统计对象
     */
    private MarketStats calculateStats(List<PropertyRecord> data) {
        // 计算平均面积
        double avg = data.stream().mapToInt(PropertyRecord::sqft).average().orElse(1600);
        // 计算中位数面积
        double median = data.stream().mapToInt(PropertyRecord::sqft)
                .sorted().skip(data.size() / 2).findFirst().orElse(1600);
        // 计算平均卧室数
        double avgBedrooms = data.stream().mapToInt(PropertyRecord::bedrooms).average().orElse(3.0);
        // 计算平均卫生间数
        double avgBathrooms = data.stream().mapToDouble(PropertyRecord::bathrooms).average().orElse(2.0);
        return new MarketStats(avg, median, data.size(), 15, avg, avgBedrooms, avgBathrooms);
    }

    /**
     * 获取月度趋势数据
     *
     * @param months 需要获取的月份数
     * @return 月度趋势数据列表
     */
    public List<MonthlyTrend> getTrends(int months) {
        List<MonthlyTrend> trends = new ArrayList<>();
        String[] monthNames = {"Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"};
        double baseSqft = 1650;

        // 从指定月份往前推
        for (int i = Math.max(0, 11 - months); i < 12; i++) {
            // 计算增长系数
            double growth = (i - 6) * 0.015;
            // 计算面积
            double sqft = baseSqft * (1 + growth);
            // 计算成交量
            int sales = 100 + (i * 10);
            // 计算挂牌天数
            int daysOnMarket = 20 - (i * 1);
            trends.add(new MonthlyTrend(monthNames[i], sqft, sales, Math.max(daysOnMarket, 10)));
        }
        return trends;
    }

    /**
     * 获取市场细分数据
     * 使用缓存提高性能
     *
     * @return 市场细分数据列表
     */
    @Cacheable(value = "segmentData", unless = "#result.isEmpty()")
    public List<SegmentData> getSegmentData() {
        // 按房产类型分组统计
        Map<String, Long> counts = dataset.stream()
                .collect(Collectors.groupingBy(PropertyRecord::propertyType, Collectors.counting()));

        // 转换为SegmentData列表
        return counts.entrySet().stream()
                .map(e -> new SegmentData(e.getKey(), e.getValue() * 100.0 / dataset.size(), e.getValue()))
                .sorted(Comparator.comparingDouble(SegmentData::percentage).reversed())
                .toList();
    }

    /**
     * 获取价格分布数据
     *
     * @param propertyType 房产类型
     * @param location 位置
     * @return 价格分布数据，包含最小值、最大值、平均值、中位数和分桶统计
     */
    public Map<String, Object> getPriceDistribution(String propertyType, String location) {
        // 筛选数据
        List<PropertyRecord> data = filterData(propertyType, "all", location);

        // 获取面积列表并排序
        List<Integer> sqfts = data.stream()
                .map(PropertyRecord::sqft)
                .sorted()
                .toList();

        Map<String, Object> distribution = new HashMap<>();

        // 计算最小值
        distribution.put("min", sqfts.isEmpty() ? 0 : sqfts.get(0));
        // 计算最大值
        distribution.put("max", sqfts.isEmpty() ? 0 : sqfts.get(sqfts.size() - 1));
        // 计算平均值
        distribution.put("mean", sqfts.isEmpty() ? 0 : sqfts.stream().mapToInt(Integer::intValue).average().orElse(0));
        // 计算中位数
        distribution.put("median", sqfts.isEmpty() ? 0 : sqfts.get(sqfts.size() / 2));

        // 按面积区间分桶统计
        Map<String, Long> buckets = sqfts.stream()
                .collect(Collectors.groupingBy(
                        s -> {
                            if (s < 1200) return "<1200";
                            if (s < 1600) return "1200-1600";
                            if (s < 2000) return "1600-2000";
                            if (s < 2400) return "2000-2400";
                            return "2400+";
                        },
                        Collectors.counting()
                ));

        distribution.put("buckets", buckets);
        distribution.put("total", data.size());

        return distribution;
    }

    /**
     * 获取位置统计数据
     *
     * @return 位置统计数据列表
     */
    public List<LocationStats> getLocationStats() {
        // 按位置分组统计建筑面积
        Map<String, DoubleSummaryStatistics> stats = dataset.stream()
                .collect(Collectors.groupingBy(
                        PropertyRecord::location,
                        Collectors.summarizingDouble(PropertyRecord::sqft)
                ));

        // 按位置分组统计学校评分
        Map<String, DoubleSummaryStatistics> schoolStats = dataset.stream()
                .collect(Collectors.groupingBy(
                        PropertyRecord::location,
                        Collectors.summarizingDouble(PropertyRecord::schoolRating)
                ));

        // 构建位置统计数据列表
        return stats.entrySet().stream()
                .map(e -> new LocationStats(
                        e.getKey(),
                        e.getValue().getAverage(),
                        e.getValue().getCount(),
                        calculateGrowthRate(e.getKey()),
                        schoolStats.get(e.getKey()) != null ? schoolStats.get(e.getKey()).getAverage() : 7.0
                ))
                .sorted(Comparator.comparingDouble(LocationStats::avgPrice).reversed())
                .toList();
    }

    /**
     * 计算位置增长率
     * 根据位置类型返回预设的价格增长率
     *
     * @param location 位置名称
     * @return 价格增长率百分比
     */
    private double calculateGrowthRate(String location) {
        return switch (location) {
            case "urban" -> 8.5;
            case "suburban" -> 5.2;
            case "rural" -> 3.1;
            default -> 5.0;
        };
    }

    /**
     * 市场模拟
     * 根据输入参数模拟市场变化并预测价格
     *
     * @param request 模拟请求参数
     * @return 模拟结果
     */
    public SimulationResult simulate(SimulationRequest request) {
        // 基础面积
        double baseSqft = 1650;
        // 获取房产类型系数
        double typeMultiplier = getTypeMultiplier(request.propertyType());
        // 获取位置系数
        double locationMultiplier = getLocationMultiplier(request.location());
        // 计算利率影响：利率上升会导致价格下降
        double rateImpact = 1 + (request.interestRateChange() * -0.05);
        // 计算需求影响：需求增加会导致价格上涨
        double demandImpact = 1 + (request.demandChange() * 0.03);

        // 计算模拟面积
        double simulatedSqft = baseSqft * typeMultiplier * locationMultiplier * rateImpact * demandImpact;

        // 构建因素分解
        Map<String, Double> factorBreakdown = new HashMap<>();
        factorBreakdown.put("basePrice", baseSqft);
        factorBreakdown.put("typeMultiplier", typeMultiplier);
        factorBreakdown.put("locationMultiplier", locationMultiplier);
        factorBreakdown.put("rateImpact", rateImpact);
        factorBreakdown.put("demandImpact", demandImpact);

        // 返回模拟结果
        return new SimulationResult(
                Math.round(simulatedSqft / 10) * 10,
                simulatedSqft / baseSqft * 100 - 100,
                factorBreakdown
        );
    }

    /**
     * 获取房产类型系数
     * 不同房产类型对价格有不同的影响系数
     *
     * @param type 房产类型
     * @return 类型系数
     */
    private double getTypeMultiplier(String type) {
        return switch (type) {
            case "Single Family" -> 1.2;
            case "Apartment" -> 0.8;
            case "Condo" -> 0.95;
            case "Townhouse" -> 1.0;
            default -> 1.0;
        };
    }

    /**
     * 获取位置系数
     * 不同位置对价格有不同的影响系数
     *
     * @param location 位置
     * @return 位置系数
     */
    private double getLocationMultiplier(String location) {
        return switch (location) {
            case "urban" -> 1.3;
            case "suburban" -> 1.1;
            case "rural" -> 0.85;
            default -> 1.0;
        };
    }

    /**
     * 批量预测
     * 对多个房产进行价格预测
     *
     * @param request 批量预测请求
     * @return 批量预测结果
     */
    public BatchPredictionResult batchPredict(BatchPredictionRequest request) {
        // 将输入转换为房产记录
        List<PropertyRecord> records = request.properties().stream()
                .map(p -> new PropertyRecord(
                        "BATCH-" + System.currentTimeMillis(),
                        p.propertyType(),
                        p.location(),
                        p.yearBuilt(),
                        p.sqft(),
                        p.bedrooms(),
                        p.bathrooms(),
                        p.sqft() * 2,
                        5.0,
                        7.0,
                        LocalDateTime.now()
                ))
                .toList();

        // 计算平均预测面积
        double avgPredicted = records.stream()
                .mapToInt(PropertyRecord::sqft)
                .average()
                .orElse(1650);

        // 返回批量预测结果
        return new BatchPredictionResult(
                records.size(),
                Math.round(avgPredicted / 10) * 10,
                records
        );
    }

    /**
     * 导出为CSV格式
     * 将筛选后的数据导出为CSV字符串
     *
     * @param propertyType 房产类型筛选条件
     * @param priceRange 价格区间筛选条件
     * @param location 位置筛选条件
     * @return CSV格式的字符串
     */
    public String exportToCsv(String propertyType, String priceRange, String location) {
        // 筛选数据
        List<PropertyRecord> data = filterData(propertyType, priceRange, location);

        // 构建CSV内容
        StringBuilder csv = new StringBuilder();
        csv.append("ID,Type,Location,YearBuilt,Sqft,Bedrooms,Bathrooms,LotSize,DistanceToCityCenter,SchoolRating\n");

        // 添加每条记录
        for (PropertyRecord p : data) {
            csv.append(String.format("%s,%s,%s,%d,%d,%d,%.1f,%d,%.1f,%.1f\n",
                    p.id(),
                    p.propertyType(),
                    p.location(),
                    p.yearBuilt(),
                    p.sqft(),
                    p.bedrooms(),
                    p.bathrooms(),
                    p.lotSize(),
                    p.distanceToCityCenter(),
                    p.schoolRating()
            ));
        }

        return csv.toString();
    }

    /**
     * 获取筛选选项
     * 返回可用的房产类型、价格区间和位置选项
     *
     * @return 筛选选项对象
     */
    public FilterOptions getFilterOptions() {
        // 获取所有房产类型
        Set<String> propertyTypes = dataset.stream()
                .map(PropertyRecord::propertyType)
                .collect(Collectors.toSet());
        propertyTypes.add("all");

        // 获取所有位置
        Set<String> locations = dataset.stream()
                .map(PropertyRecord::location)
                .collect(Collectors.toSet());
        locations.add("all");

        // 返回筛选选项
        return new FilterOptions(
                new ArrayList<>(propertyTypes),
                List.of("all", "<1200", "1200-1600", "1600-2000", "2000-2400", "2400+"),
                new ArrayList<>(locations)
        );
    }

    /**
     * 获取所有房产记录
     *
     * @return 房产记录列表
     */
    public List<PropertyRecord> getAllRecords() {
        return new ArrayList<>(dataset);
    }
}