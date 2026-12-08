package com.psms.dto.analytics;

import com.psms.dto.sale.SaleResponse;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/**
 * Detailed analytics and sales performance report payload returned by GET /api/analytics/reports.
 */
public class SalesReportResponse {

    private LocalDate startDate;
    private LocalDate endDate;
    private BigDecimal totalRevenue;
    private BigDecimal pendingRevenue;
    private long totalDeals;
    private long paidDeals;
    private long pendingDeals;
    private long cancelledDeals;
    private BigDecimal averageSalePrice;
    private double conversionRatePercent;
    private List<MonthlyTrendPoint> monthlyPerformance;
    private List<PropertyStatusBreakdownItem> propertyStatusBreakdown;
    private List<PropertyTypePerformanceItem> revenueByPropertyType;
    private List<PaymentStatusSummaryItem> paymentStatusBreakdown;
    private List<SaleResponse> recentSales;

    public LocalDate getStartDate() {
        return startDate;
    }

    public void setStartDate(LocalDate startDate) {
        this.startDate = startDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public void setEndDate(LocalDate endDate) {
        this.endDate = endDate;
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

    public long getTotalDeals() {
        return totalDeals;
    }

    public void setTotalDeals(long totalDeals) {
        this.totalDeals = totalDeals;
    }

    public long getPaidDeals() {
        return paidDeals;
    }

    public void setPaidDeals(long paidDeals) {
        this.paidDeals = paidDeals;
    }

    public long getPendingDeals() {
        return pendingDeals;
    }

    public void setPendingDeals(long pendingDeals) {
        this.pendingDeals = pendingDeals;
    }

    public long getCancelledDeals() {
        return cancelledDeals;
    }

    public void setCancelledDeals(long cancelledDeals) {
        this.cancelledDeals = cancelledDeals;
    }

    public BigDecimal getAverageSalePrice() {
        return averageSalePrice;
    }

    public void setAverageSalePrice(BigDecimal averageSalePrice) {
        this.averageSalePrice = averageSalePrice;
    }

    public double getConversionRatePercent() {
        return conversionRatePercent;
    }

    public void setConversionRatePercent(double conversionRatePercent) {
        this.conversionRatePercent = conversionRatePercent;
    }

    public List<MonthlyTrendPoint> getMonthlyPerformance() {
        return monthlyPerformance;
    }

    public void setMonthlyPerformance(List<MonthlyTrendPoint> monthlyPerformance) {
        this.monthlyPerformance = monthlyPerformance;
    }

    public List<PropertyStatusBreakdownItem> getPropertyStatusBreakdown() {
        return propertyStatusBreakdown;
    }

    public void setPropertyStatusBreakdown(List<PropertyStatusBreakdownItem> propertyStatusBreakdown) {
        this.propertyStatusBreakdown = propertyStatusBreakdown;
    }

    public List<PropertyTypePerformanceItem> getRevenueByPropertyType() {
        return revenueByPropertyType;
    }

    public void setRevenueByPropertyType(List<PropertyTypePerformanceItem> revenueByPropertyType) {
        this.revenueByPropertyType = revenueByPropertyType;
    }

    public List<PaymentStatusSummaryItem> getPaymentStatusBreakdown() {
        return paymentStatusBreakdown;
    }

    public void setPaymentStatusBreakdown(List<PaymentStatusSummaryItem> paymentStatusBreakdown) {
        this.paymentStatusBreakdown = paymentStatusBreakdown;
    }

    public List<SaleResponse> getRecentSales() {
        return recentSales;
    }

    public void setRecentSales(List<SaleResponse> recentSales) {
        this.recentSales = recentSales;
    }
}
