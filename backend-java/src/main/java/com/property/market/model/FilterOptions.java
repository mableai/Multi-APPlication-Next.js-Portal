package com.property.market.model;

import java.util.List;

public record FilterOptions(
    List<String> propertyTypes,
    List<String> priceRanges,
    List<String> locations
) {}
