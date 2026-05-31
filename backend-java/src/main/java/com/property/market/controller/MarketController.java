package com.property.market.controller;

import com.property.market.model.*;
import com.property.market.service.MarketAnalysisService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/market")
@CrossOrigin(origins = "*")
public class MarketController {

    @Autowired
    private MarketAnalysisService marketService;

    @GetMapping("/stats")
    public ResponseEntity<MarketData> getMarketStats(
            @RequestParam(defaultValue = "all") String propertyType,
            @RequestParam(defaultValue = "all") String priceRange,
            @RequestParam(defaultValue = "all") String location) {
        return ResponseEntity.ok(marketService.getMarketData(propertyType, priceRange, location));
    }

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardData> getDashboardData() {
        return ResponseEntity.ok(marketService.getDashboardData());
    }

    @GetMapping("/trends")
    public ResponseEntity<List<MonthlyTrend>> getTrends(
            @RequestParam(defaultValue = "6") int months) {
        return ResponseEntity.ok(marketService.getTrends(months));
    }

    @GetMapping("/segments")
    public ResponseEntity<List<SegmentData>> getSegments() {
        return ResponseEntity.ok(marketService.getSegmentData());
    }

    @GetMapping("/distribution")
    public ResponseEntity<Map<String, Object>> getPriceDistribution(
            @RequestParam(defaultValue = "all") String propertyType,
            @RequestParam(defaultValue = "all") String location) {
        return ResponseEntity.ok(marketService.getPriceDistribution(propertyType, location));
    }

    @GetMapping("/locations")
    public ResponseEntity<List<LocationStats>> getLocationStats() {
        return ResponseEntity.ok(marketService.getLocationStats());
    }

    @PostMapping("/simulate")
    public ResponseEntity<SimulationResult> simulate(
            @RequestBody SimulationRequest request) {
        return ResponseEntity.ok(marketService.simulate(request));
    }

    @PostMapping("/batch-predict")
    public ResponseEntity<BatchPredictionResult> batchPredict(
            @RequestBody BatchPredictionRequest request) {
        return ResponseEntity.ok(marketService.batchPredict(request));
    }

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

    @GetMapping("/filter-options")
    public ResponseEntity<FilterOptions> getFilterOptions() {
        return ResponseEntity.ok(marketService.getFilterOptions());
    }

    @GetMapping("/records")
    public ResponseEntity<List<PropertyRecord>> getRecords() {
        return ResponseEntity.ok(marketService.getAllRecords());
    }

    @GetMapping("/health")
    public String healthCheck() {
        return "OK";
    }
}
