package com.psms.dto.analytics;

import java.math.BigDecimal;

/**
 * Represents one month's sales count and revenue total for charts.
 */
public class MonthlyTrendPoint {

    private String monthKey;
    private String monthLabel;
    private long salesCount;
    private BigDecimal revenue;

    public MonthlyTrendPoint() {
    }

    public MonthlyTrendPoint(String monthKey, String monthLabel, long salesCount, BigDecimal revenue) {
        this.monthKey = monthKey;
        this.monthLabel = monthLabel;
        this.salesCount = salesCount;
        this.revenue = revenue;
    }

    public String getMonthKey() {
        return monthKey;
    }

    public void setMonthKey(String monthKey) {
        this.monthKey = monthKey;
    }

    public String getMonthLabel() {
        return monthLabel;
    }

    public void setMonthLabel(String monthLabel) {
        this.monthLabel = monthLabel;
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
