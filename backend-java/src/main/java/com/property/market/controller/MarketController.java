package com.property.market.controller;

import com.property.market.model.*;
import com.property.market.service.MarketAnalysisService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * 市场分析控制器
 * 提供房产市场分析相关的API接口，包括统计数据、趋势分析、模拟预测等功能
 */
@RestController
@RequestMapping("/api/market")
@CrossOrigin(origins = "*")
public class MarketController {

    @Autowired
    private MarketAnalysisService marketService;

    /**
     * 获取市场统计数据
     * 根据房产类型、价格区间和位置筛选市场数据
     * 
     * @param propertyType 房产类型，默认"all"表示全部
     * @param priceRange 价格区间，默认"all"表示全部
     * @param location 位置，默认"all"表示全部
     * @return 市场数据，包括月度趋势、细分数据和统计信息
     */
    @GetMapping("/stats")
    public ResponseEntity<MarketData> getMarketStats(
            @RequestParam(defaultValue = "all") String propertyType,
            @RequestParam(defaultValue = "all") String priceRange,
            @RequestParam(defaultValue = "all") String location) {
        return ResponseEntity.ok(marketService.getMarketData(propertyType, priceRange, location));
    }

    /**
     * 获取仪表板数据
     * 返回完整的市场分析仪表板所需的所有数据
     * 
     * @return 仪表板数据，包括统计、细分、趋势和位置统计
     */
    @GetMapping("/dashboard")
    public ResponseEntity<DashboardData> getDashboardData() {
        return ResponseEntity.ok(marketService.getDashboardData());
    }

    /**
     * 获取月度趋势数据
     * 
     * @param months 月份数，默认6个月
     * @return 月度趋势数据列表
     */
    @GetMapping("/trends")
    public ResponseEntity<List<MonthlyTrend>> getTrends(
            @RequestParam(defaultValue = "6") int months) {
        return ResponseEntity.ok(marketService.getTrends(months));
    }

    /**
     * 获取市场细分数据
     * 
     * @return 市场细分数据列表
     */
    @GetMapping("/segments")
    public ResponseEntity<List<SegmentData>> getSegments() {
        return ResponseEntity.ok(marketService.getSegmentData());
    }

    /**
     * 获取价格分布数据
     * 
     * @param propertyType 房产类型，默认"all"表示全部
     * @param location 位置，默认"all"表示全部
     * @return 价格分布数据，包括最小值、最大值、平均值、中位数和分桶
     */
    @GetMapping("/distribution")
    public ResponseEntity<Map<String, Object>> getPriceDistribution(
            @RequestParam(defaultValue = "all") String propertyType,
            @RequestParam(defaultValue = "all") String location) {
        return ResponseEntity.ok(marketService.getPriceDistribution(propertyType, location));
    }

    /**
     * 获取位置统计数据
     * 
     * @return 位置统计数据列表
     */
    @GetMapping("/locations")
    public ResponseEntity<List<LocationStats>> getLocationStats() {
        return ResponseEntity.ok(marketService.getLocationStats());
    }

    /**
     * 进行市场模拟
     * 根据输入参数模拟市场变化并预测结果
     * 
     * @param request 模拟请求参数，包括房产类型、位置、利率变化和需求变化
     * @return 模拟结果，包括预测价格、价格变化百分比和因素分解
     */
    @PostMapping("/simulate")
    public ResponseEntity<SimulationResult> simulate(
            @RequestBody SimulationRequest request) {
        return ResponseEntity.ok(marketService.simulate(request));
    }

    /**
     * 批量预测房产价格
     * 
     * @param request 批量预测请求，包含多个房产输入
     * @return 批量预测结果，包括总房产数、平均预测价格和房产记录列表
     */
    @PostMapping("/batch-predict")
    public ResponseEntity<BatchPredictionResult> batchPredict(
            @RequestBody BatchPredictionRequest request) {
        return ResponseEntity.ok(marketService.batchPredict(request));
    }

    /**
     * 导出市场分析数据为CSV文件
     * 
     * @param propertyType 房产类型，默认"all"表示全部
     * @param priceRange 价格区间，默认"all"表示全部
     * @param location 位置，默认"all"表示全部
     * @return CSV文件内容
     */
    @GetMapping("/export/csv")
    public ResponseEntity<String> exportCsv(
            @RequestParam(defaultValue = "all") String propertyType,
            @RequestParam(defaultValue = "all") String priceRange,
            @RequestParam(defaultValue = "all") String location) {
        String csv = marketService.exportToCsv(propertyType, priceRange, location);
        return ResponseEntity.ok()
                .header("Content-Type", "text/csv")
                .header("Content-Disposition", "attachment; filename=market-analysis.csv")
                .body(csv);
    }

    /**
     * 获取筛选选项
     * 返回可用的房产类型、价格区间和位置选项
     * 
     * @return 筛选选项
     */
    @GetMapping("/filter-options")
    public ResponseEntity<FilterOptions> getFilterOptions() {
        return ResponseEntity.ok(marketService.getFilterOptions());
    }

    /**
     * 获取所有房产记录
     * 
     * @return 房产记录列表
     */
    @GetMapping("/records")
    public ResponseEntity<List<PropertyRecord>> getRecords() {
        return ResponseEntity.ok(marketService.getAllRecords());
    }

    /**
     * 健康检查接口
     * 
     * @return "OK"表示服务正常
     */
    @GetMapping("/health")
    public String healthCheck() {
        return "OK";
    }
}
