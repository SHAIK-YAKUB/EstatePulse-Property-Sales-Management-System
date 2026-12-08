package com.psms.dto.analytics;

import com.psms.dto.property.PropertyResponse;
import com.psms.dto.sale.SaleResponse;
import java.math.BigDecimal;
import java.util.List;

/**
 * Complete payload returned by GET /api/analytics/dashboard.
 */
public class DashboardSummaryResponse {

    private long totalProperties;
    private long availableProperties;
    private long pendingProperties;
    private long soldProperties;
    private long totalCustomers;
    private long totalSalesCount;
    private long paidSalesCount;
    private long pendingSalesCount;
    private long totalEnquiries;
    private long newEnquiries;
    private BigDecimal totalRevenue;
    private BigDecimal pendingRevenue;
    private List<MonthlyTrendPoint> monthlyTrends;
    private List<PropertyStatusBreakdownItem> propertyStatusBreakdown;
    private List<SaleResponse> recentSales;
    private List<PropertyResponse> recentProperties;

    public long getTotalProperties() {
        return totalProperties;
    }

    public void setTotalProperties(long totalProperties) {
        this.totalProperties = totalProperties;
    }

    public long getAvailableProperties() {
        return availableProperties;
    }

    public void setAvailableProperties(long availableProperties) {
        this.availableProperties = availableProperties;
    }

    public long getPendingProperties() {
        return pendingProperties;
    }

    public void setPendingProperties(long pendingProperties) {
        this.pendingProperties = pendingProperties;
    }

    public long getSoldProperties() {
        return soldProperties;
    }

    public void setSoldProperties(long soldProperties) {
        this.soldProperties = soldProperties;
    }

    public long getTotalCustomers() {
        return totalCustomers;
    }

    public void setTotalCustomers(long totalCustomers) {
        this.totalCustomers = totalCustomers;
    }

    public long getTotalSalesCount() {
        return totalSalesCount;
    }

    public void setTotalSalesCount(long totalSalesCount) {
        this.totalSalesCount = totalSalesCount;
    }

    public long getPaidSalesCount() {
        return paidSalesCount;
    }

    public void setPaidSalesCount(long paidSalesCount) {
        this.paidSalesCount = paidSalesCount;
    }

    public long getPendingSalesCount() {
        return pendingSalesCount;
    }

    public void setPendingSalesCount(long pendingSalesCount) {
        this.pendingSalesCount = pendingSalesCount;
    }

    public long getTotalEnquiries() {
        return totalEnquiries;
    }

    public void setTotalEnquiries(long totalEnquiries) {
        this.totalEnquiries = totalEnquiries;
    }

    public long getNewEnquiries() {
        return newEnquiries;
    }

    public void setNewEnquiries(long newEnquiries) {
        this.newEnquiries = newEnquiries;
    }

    public BigDecimal getTotalRevenue() {
        return totalRevenue;
    }

    public void setTotalRevenue(BigDecimal totalRevenue) {
        this.totalRevenue = totalRevenue;
    }

    public BigDecimal getPendingRevenue() {
        return pendingRevenue;
    }

    public void setPendingRevenue(BigDecimal pendingRevenue) {
        this.pendingRevenue = pendingRevenue;
    }

    public List<MonthlyTrendPoint> getMonthlyTrends() {
        return monthlyTrends;
    }

    public void setMonthlyTrends(List<MonthlyTrendPoint> monthlyTrends) {
        this.monthlyTrends = monthlyTrends;
    }

    public List<PropertyStatusBreakdownItem> getPropertyStatusBreakdown() {
        return propertyStatusBreakdown;
    }

    public void setPropertyStatusBreakdown(List<PropertyStatusBreakdownItem> propertyStatusBreakdown) {
        this.propertyStatusBreakdown = propertyStatusBreakdown;
    }

    public List<SaleResponse> getRecentSales() {
        return recentSales;
    }

    public void setRecentSales(List<SaleResponse> recentSales) {
        this.recentSales = recentSales;
    }

    public List<PropertyResponse> getRecentProperties() {
        return recentProperties;
    }

    public void setRecentProperties(List<PropertyResponse> recentProperties) {
        this.recentProperties = recentProperties;
    }
}
