package com.property.market.service;

import com.property.market.model.*;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class MarketAnalysisService {

    private final List<PropertyRecord> dataset;

    public MarketAnalysisService() {
        this.dataset = loadDataset();
    }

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

    @Cacheable(value = "dashboardData", unless = "#result == null")
    public DashboardData getDashboardData() {
        Map<String, Long> countByType = dataset.stream()
                .collect(Collectors.groupingBy(PropertyRecord::propertyType, Collectors.counting()));

        List<SegmentData> segments = countByType.entrySet().stream()
                .map(e -> new SegmentData(e.getKey(), e.getValue() * 100.0 / dataset.size(), e.getValue()))
                .sorted(Comparator.comparingDouble(SegmentData::percentage).reversed())
                .toList();

        double avgSqft = dataset.stream().mapToInt(PropertyRecord::sqft).average().orElse(1600);
        double medianSqft = dataset.stream().mapToInt(PropertyRecord::sqft)
                .sorted().skip(dataset.size() / 2).findFirst().orElse(1600);
        long totalListings = dataset.size();
        int avgDaysOnMarket = 15;
        double avgBedrooms = dataset.stream().mapToInt(PropertyRecord::bedrooms).average().orElse(3.0);
        double avgBathrooms = dataset.stream().mapToDouble(PropertyRecord::bathrooms).average().orElse(2.0);

        MarketStats stats = new MarketStats(avgSqft, medianSqft, (int) totalListings, avgDaysOnMarket, avgSqft, avgBedrooms, avgBathrooms);

        List<MonthlyTrend> trends = getTrends(6);

        Map<String, DoubleSummaryStatistics> sqftByLocation = dataset.stream()
                .collect(Collectors.groupingBy(
                        PropertyRecord::location,
                        Collectors.summarizingDouble(PropertyRecord::sqft)
                ));

        Map<String, DoubleSummaryStatistics> schoolRatingByLocation = dataset.stream()
                .collect(Collectors.groupingBy(
                        PropertyRecord::location,
                        Collectors.summarizingDouble(PropertyRecord::schoolRating)
                ));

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

    public MarketData getMarketData(String propertyType, String priceRange, String location) {
        List<PropertyRecord> data = filterData(propertyType, priceRange, location);

        List<MonthlyTrend> trends = generateTrends(data);
        List<SegmentData> segments = calculateSegments(data);
        MarketStats stats = calculateStats(data);

        return new MarketData(trends, segments, stats);
    }

    private List<PropertyRecord> filterData(String propertyType, String priceRange, String location) {
        return dataset.stream()
                .filter(p -> propertyType.equals("all") || p.propertyType().equalsIgnoreCase(propertyType))
                .filter(p -> location.equals("all") || p.location().equalsIgnoreCase(location))
                .toList();
    }

    private List<MonthlyTrend> generateTrends(List<PropertyRecord> data) {
        List<MonthlyTrend> trends = new ArrayList<>();
        String[] months = {"Jan", "Feb", "Mar", "Apr", "May", "Jun"};
        double baseSqft = data.stream().mapToInt(PropertyRecord::sqft).average().orElse(1600);

        for (int i = 0; i < months.length; i++) {
            double sqft = baseSqft * (0.95 + (i * 0.02));
            int sales = data.size() / 6 + (i * 2);
            int daysOnMarket = 18 - (i * 1);
            trends.add(new MonthlyTrend(months[i], sqft, Math.max(sales, 1), Math.max(daysOnMarket, 10)));
        }
        return trends;
    }

    private List<SegmentData> calculateSegments(List<PropertyRecord> data) {
        Map<String, Long> counts = data.stream()
                .collect(Collectors.groupingBy(PropertyRecord::propertyType, Collectors.counting()));

        return counts.entrySet().stream()
                .map(e -> new SegmentData(e.getKey(), e.getValue() * 100.0 / data.size(), e.getValue()))
                .sorted(Comparator.comparingDouble(SegmentData::percentage).reversed())
                .toList();
    }

    private MarketStats calculateStats(List<PropertyRecord> data) {
        double avg = data.stream().mapToInt(PropertyRecord::sqft).average().orElse(1600);
        double median = data.stream().mapToInt(PropertyRecord::sqft)
                .sorted().skip(data.size() / 2).findFirst().orElse(1600);
        double avgBedrooms = data.stream().mapToInt(PropertyRecord::bedrooms).average().orElse(3.0);
        double avgBathrooms = data.stream().mapToDouble(PropertyRecord::bathrooms).average().orElse(2.0);
        return new MarketStats(avg, median, data.size(), 15, avg, avgBedrooms, avgBathrooms);
    }

    public List<MonthlyTrend> getTrends(int months) {
        List<MonthlyTrend> trends = new ArrayList<>();
        String[] monthNames = {"Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"};
        double baseSqft = 1650;

        for (int i = Math.max(0, 11 - months); i < 12; i++) {
            double growth = (i - 6) * 0.015;
            double sqft = baseSqft * (1 + growth);
            int sales = 100 + (i * 10);
            int daysOnMarket = 20 - (i * 1);
            trends.add(new MonthlyTrend(monthNames[i], sqft, sales, Math.max(daysOnMarket, 10)));
        }
        return trends;
    }

    @Cacheable(value = "segmentData", unless = "#result.isEmpty()")
    public List<SegmentData> getSegmentData() {
        Map<String, Long> counts = dataset.stream()
                .collect(Collectors.groupingBy(PropertyRecord::propertyType, Collectors.counting()));

        return counts.entrySet().stream()
                .map(e -> new SegmentData(e.getKey(), e.getValue() * 100.0 / dataset.size(), e.getValue()))
                .sorted(Comparator.comparingDouble(SegmentData::percentage).reversed())
                .toList();
    }

    public Map<String, Object> getPriceDistribution(String propertyType, String location) {
        List<PropertyRecord> data = filterData(propertyType, "all", location);

        List<Integer> sqfts = data.stream()
                .map(PropertyRecord::sqft)
                .sorted()
                .toList();

        Map<String, Object> distribution = new HashMap<>();

        distribution.put("min", sqfts.isEmpty() ? 0 : sqfts.get(0));
        distribution.put("max", sqfts.isEmpty() ? 0 : sqfts.get(sqfts.size() - 1));
        distribution.put("mean", sqfts.isEmpty() ? 0 : sqfts.stream().mapToInt(Integer::intValue).average().orElse(0));
        distribution.put("median", sqfts.isEmpty() ? 0 : sqfts.get(sqfts.size() / 2));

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

    public List<LocationStats> getLocationStats() {
        Map<String, DoubleSummaryStatistics> stats = dataset.stream()
                .collect(Collectors.groupingBy(
                        PropertyRecord::location,
                        Collectors.summarizingDouble(PropertyRecord::sqft)
                ));

        Map<String, DoubleSummaryStatistics> schoolStats = dataset.stream()
                .collect(Collectors.groupingBy(
                        PropertyRecord::location,
                        Collectors.summarizingDouble(PropertyRecord::schoolRating)
                ));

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

    private double calculateGrowthRate(String location) {
        return switch (location) {
            case "urban" -> 8.5;
            case "suburban" -> 5.2;
            case "rural" -> 3.1;
            default -> 5.0;
        };
    }

    public SimulationResult simulate(SimulationRequest request) {
        double baseSqft = 1650;
        double typeMultiplier = getTypeMultiplier(request.propertyType());
        double locationMultiplier = getLocationMultiplier(request.location());
        double rateImpact = 1 + (request.interestRateChange() * -0.05);
        double demandImpact = 1 + (request.demandChange() * 0.03);

        double simulatedSqft = baseSqft * typeMultiplier * locationMultiplier * rateImpact * demandImpact;

        Map<String, Double> factorBreakdown = new HashMap<>();
        factorBreakdown.put("basePrice", baseSqft);
        factorBreakdown.put("typeMultiplier", typeMultiplier);
        factorBreakdown.put("locationMultiplier", locationMultiplier);
        factorBreakdown.put("rateImpact", rateImpact);
        factorBreakdown.put("demandImpact", demandImpact);

        return new SimulationResult(
                Math.round(simulatedSqft / 10) * 10,
                simulatedSqft / baseSqft * 100 - 100,
                factorBreakdown
        );
    }

    private double getTypeMultiplier(String type) {
        return switch (type) {
            case "Single Family" -> 1.2;
            case "Apartment" -> 0.8;
            case "Condo" -> 0.95;
            case "Townhouse" -> 1.0;
            default -> 1.0;
        };
    }

    private double getLocationMultiplier(String location) {
        return switch (location) {
            case "urban" -> 1.3;
            case "suburban" -> 1.1;
            case "rural" -> 0.85;
            default -> 1.0;
        };
    }

    public BatchPredictionResult batchPredict(BatchPredictionRequest request) {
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

        double avgPredicted = records.stream()
                .mapToInt(PropertyRecord::sqft)
                .average()
                .orElse(1650);

        return new BatchPredictionResult(
                records.size(),
                Math.round(avgPredicted / 10) * 10,
                records
        );
    }

    public String exportToCsv(String propertyType, String priceRange, String location) {
        List<PropertyRecord> data = filterData(propertyType, priceRange, location);

        StringBuilder csv = new StringBuilder();
        csv.append("ID,Type,Location,YearBuilt,Sqft,Bedrooms,Bathrooms,LotSize,DistanceToCityCenter,SchoolRating\n");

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

    public FilterOptions getFilterOptions() {
        Set<String> propertyTypes = dataset.stream()
                .map(PropertyRecord::propertyType)
                .collect(Collectors.toSet());
        propertyTypes.add("all");

        Set<String> locations = dataset.stream()
                .map(PropertyRecord::location)
                .collect(Collectors.toSet());
        locations.add("all");

        return new FilterOptions(
                new ArrayList<>(propertyTypes),
                List.of("all", "<1200", "1200-1600", "1600-2000", "2000-2400", "2400+"),
                new ArrayList<>(locations)
        );
    }

    public List<PropertyRecord> getAllRecords() {
        return new ArrayList<>(dataset);
    }
}
