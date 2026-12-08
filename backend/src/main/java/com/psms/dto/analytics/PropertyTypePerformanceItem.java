package com.psms.dto.analytics;

import com.psms.entity.PropertyType;
import java.math.BigDecimal;

/**
 * Represents sales volume and paid revenue grouped by property type.
 */
public class PropertyTypePerformanceItem {

    private PropertyType propertyType;
    private long salesCount;
    private BigDecimal revenue;

    public PropertyTypePerformanceItem() {
    }

    public PropertyTypePerformanceItem(PropertyType propertyType, long salesCount, BigDecimal revenue) {
        this.propertyType = propertyType;
        this.salesCount = salesCount;
        this.revenue = revenue;
    }

    public PropertyType getPropertyType() {
        return propertyType;
    }

    public void setPropertyType(PropertyType propertyType) {
        this.propertyType = propertyType;
    }

    public long getSalesCount() {
        return salesCount;
    }

    public void setSalesCount(long salesCount) {
        this.salesCount = salesCount;
    }

    public BigDecimal getRevenue() {
        return revenue;
    }

    public void setRevenue(BigDecimal revenue) {
        this.revenue = revenue;
    }
}
