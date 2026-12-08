package com.psms.service;

import com.psms.dto.analytics.DashboardSummaryResponse;
import com.psms.dto.analytics.MonthlyTrendPoint;
import com.psms.dto.analytics.PaymentStatusSummaryItem;
import com.psms.dto.analytics.PropertyStatusBreakdownItem;
import com.psms.dto.analytics.PropertyTypePerformanceItem;
import com.psms.dto.analytics.SalesReportResponse;
import com.psms.dto.property.PropertyResponse;
import com.psms.dto.sale.SaleResponse;
import com.psms.entity.EnquiryStatus;
import com.psms.entity.PaymentStatus;
import com.psms.entity.PropertyStatus;
import com.psms.entity.PropertyType;
import com.psms.entity.Sale;
import com.psms.exception.BadRequestException;
import com.psms.repository.CustomerRepository;
import com.psms.repository.EnquiryRepository;
import com.psms.repository.PropertyRepository;
import com.psms.repository.SaleRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Aggregates live property, customer, and sales metrics from MySQL for dashboard and reports.
 */
@Service
public class AnalyticsService {

    private static final DateTimeFormatter MONTH_KEY_FMT = DateTimeFormatter.ofPattern("yyyy-MM");
    private static final DateTimeFormatter MONTH_LABEL_FMT =
            DateTimeFormatter.ofPattern("MMM yyyy", Locale.ENGLISH);

    private final PropertyRepository propertyRepository;
    private final CustomerRepository customerRepository;
    private final SaleRepository saleRepository;
    private final EnquiryRepository enquiryRepository;

    public AnalyticsService(
            PropertyRepository propertyRepository,
            CustomerRepository customerRepository,
            SaleRepository saleRepository,
            EnquiryRepository enquiryRepository) {
        this.propertyRepository = propertyRepository;
        this.customerRepository = customerRepository;
        this.saleRepository = saleRepository;
        this.enquiryRepository = enquiryRepository;
    }

    @Transactional(readOnly = true)
    public DashboardSummaryResponse getDashboardSummary(int months) {
        int safeMonths = Math.min(Math.max(months, 1), 24);
        YearMonth endMonth = YearMonth.now();
        YearMonth startMonth = endMonth.minusMonths(safeMonths - 1L);

        long available = propertyRepository.countByStatus(PropertyStatus.AVAILABLE);
        long pending = propertyRepository.countByStatus(PropertyStatus.PENDING);
        long sold = propertyRepository.countByStatus(PropertyStatus.SOLD);
        long totalProperties = available + pending + sold;

        long totalCustomers = customerRepository.count();

        long paidSalesCount = saleRepository.countByPaymentStatus(PaymentStatus.PAID);
        long pendingSalesCount = saleRepository.countByPaymentStatusIn(
                List.of(PaymentStatus.PENDING, PaymentStatus.PARTIAL)
        );
        long totalSalesCount = paidSalesCount + pendingSalesCount;
        long totalEnquiries = enquiryRepository.count();
        long newEnquiries = enquiryRepository.countByStatus(EnquiryStatus.NEW);

        BigDecimal totalRevenue = saleRepository.sumSalePriceByPaymentStatusIn(List.of(PaymentStatus.PAID));
        BigDecimal pendingRevenue = saleRepository.sumSalePriceByPaymentStatusIn(
                List.of(PaymentStatus.PENDING, PaymentStatus.PARTIAL)
        );

        List<Sale> periodSales = saleRepository.findBySaleDateBetweenOrderBySaleDateAsc(
                startMonth.atDay(1),
                endMonth.atEndOfMonth()
        );

        DashboardSummaryResponse response = new DashboardSummaryResponse();
        response.setTotalProperties(totalProperties);
        response.setAvailableProperties(available);
        response.setPendingProperties(pending);
        response.setSoldProperties(sold);
        response.setTotalCustomers(totalCustomers);
        response.setTotalSalesCount(totalSalesCount);
        response.setPaidSalesCount(paidSalesCount);
        response.setPendingSalesCount(pendingSalesCount);
        response.setTotalEnquiries(totalEnquiries);
        response.setNewEnquiries(newEnquiries);
        response.setTotalRevenue(totalRevenue);
        response.setPendingRevenue(pendingRevenue);
        response.setMonthlyTrends(buildMonthlyTrends(periodSales, startMonth, endMonth));
        response.setPropertyStatusBreakdown(buildPropertyStatusBreakdown(available, pending, sold));
        response.setRecentSales(
                saleRepository.findTop5ByOrderBySaleDateDescCreatedAtDesc()
                        .stream()
                        .map(SaleResponse::fromEntity)
                        .toList()
        );
        response.setRecentProperties(
                propertyRepository.findTop5ByOrderByCreatedAtDesc()
                        .stream()
                        .map(PropertyResponse::fromEntity)
                        .toList()
        );

        return response;
    }

    @Transactional(readOnly = true)
    public SalesReportResponse getSalesReport(LocalDate startDate, LocalDate endDate, int months) {
        int safeMonths = Math.min(Math.max(months, 1), 24);
        LocalDate resolvedEnd = endDate != null ? endDate : LocalDate.now();
        LocalDate resolvedStart = startDate != null
                ? startDate
                : resolvedEnd.withDayOfMonth(1).minusMonths(safeMonths - 1L);

        if (resolvedStart.isAfter(resolvedEnd)) {
            throw new BadRequestException("Start date cannot be after end date.");
        }

        List<Sale> salesInRange = saleRepository.findBySaleDateBetweenOrderBySaleDateAsc(resolvedStart, resolvedEnd);

        BigDecimal totalRevenue = BigDecimal.ZERO;
        BigDecimal pendingRevenue = BigDecimal.ZERO;
        long paidDeals = 0;
        long pendingDeals = 0;
        long cancelledDeals = 0;

        Map<PropertyType, Long> typeCounts = new EnumMap<>(PropertyType.class);
        Map<PropertyType, BigDecimal> typeRevenue = new EnumMap<>(PropertyType.class);
        for (PropertyType type : PropertyType.values()) {
            typeCounts.put(type, 0L);
            typeRevenue.put(type, BigDecimal.ZERO);
        }

        Map<PaymentStatus, Long> paymentCounts = new EnumMap<>(PaymentStatus.class);
        Map<PaymentStatus, BigDecimal> paymentAmounts = new EnumMap<>(PaymentStatus.class);
        for (PaymentStatus status : PaymentStatus.values()) {
            paymentCounts.put(status, 0L);
            paymentAmounts.put(status, BigDecimal.ZERO);
        }

        for (Sale sale : salesInRange) {
            PaymentStatus status = sale.getPaymentStatus();
            BigDecimal price = sale.getSalePrice() != null ? sale.getSalePrice() : BigDecimal.ZERO;

            paymentCounts.put(status, paymentCounts.get(status) + 1);
            paymentAmounts.put(status, paymentAmounts.get(status).add(price));

            if (status == PaymentStatus.PAID) {
                paidDeals++;
                totalRevenue = totalRevenue.add(price);
            } else if (status == PaymentStatus.PENDING || status == PaymentStatus.PARTIAL) {
                pendingDeals++;
                pendingRevenue = pendingRevenue.add(price);
            } else if (status == PaymentStatus.CANCELLED) {
                cancelledDeals++;
            }

            if (status != PaymentStatus.CANCELLED && sale.getProperty() != null) {
                PropertyType type = sale.getProperty().getPropertyType();
                typeCounts.put(type, typeCounts.get(type) + 1);
                if (status == PaymentStatus.PAID) {
                    typeRevenue.put(type, typeRevenue.get(type).add(price));
                }
            }
        }

        long totalDeals = paidDeals + pendingDeals;
        BigDecimal averageSalePrice = paidDeals > 0
                ? totalRevenue.divide(BigDecimal.valueOf(paidDeals), 2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO;

        long available = propertyRepository.countByStatus(PropertyStatus.AVAILABLE);
        long pendingProps = propertyRepository.countByStatus(PropertyStatus.PENDING);
        long sold = propertyRepository.countByStatus(PropertyStatus.SOLD);
        long totalProperties = available + pendingProps + sold;

        double conversionRatePercent = totalProperties > 0
                ? BigDecimal.valueOf(sold * 100.0 / totalProperties)
                        .setScale(1, RoundingMode.HALF_UP)
                        .doubleValue()
                : 0.0;

        YearMonth startYm = YearMonth.from(resolvedStart);
        YearMonth endYm = YearMonth.from(resolvedEnd);

        List<PropertyTypePerformanceItem> typePerformance = new ArrayList<>();
        for (PropertyType type : PropertyType.values()) {
            typePerformance.add(new PropertyTypePerformanceItem(
                    type,
                    typeCounts.get(type),
                    typeRevenue.get(type)
            ));
        }

        List<PaymentStatusSummaryItem> paymentBreakdown = new ArrayList<>();
        for (PaymentStatus status : PaymentStatus.values()) {
            paymentBreakdown.add(new PaymentStatusSummaryItem(
                    status,
                    paymentCounts.get(status),
                    paymentAmounts.get(status)
            ));
        }

        List<SaleResponse> recentInRange = salesInRange.stream()
                .sorted(Comparator.comparing(Sale::getSaleDate).reversed()
                        .thenComparing(Sale::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .limit(10)
                .map(SaleResponse::fromEntity)
                .toList();

        SalesReportResponse report = new SalesReportResponse();
        report.setStartDate(resolvedStart);
        report.setEndDate(resolvedEnd);
        report.setTotalRevenue(totalRevenue);
        report.setPendingRevenue(pendingRevenue);
        report.setTotalDeals(totalDeals);
        report.setPaidDeals(paidDeals);
        report.setPendingDeals(pendingDeals);
        report.setCancelledDeals(cancelledDeals);
        report.setAverageSalePrice(averageSalePrice);
        report.setConversionRatePercent(conversionRatePercent);
        report.setMonthlyPerformance(buildMonthlyTrends(salesInRange, startYm, endYm));
        report.setPropertyStatusBreakdown(buildPropertyStatusBreakdown(available, pendingProps, sold));
        report.setRevenueByPropertyType(typePerformance);
        report.setPaymentStatusBreakdown(paymentBreakdown);
        report.setRecentSales(recentInRange);

        return report;
    }

    private List<MonthlyTrendPoint> buildMonthlyTrends(
            List<Sale> sales,
            YearMonth startMonth,
            YearMonth endMonth) {

        Map<YearMonth, MonthlyAccumulator> buckets = new LinkedHashMap<>();
        YearMonth cursor = startMonth;
        while (!cursor.isAfter(endMonth)) {
            buckets.put(cursor, new MonthlyAccumulator());
            cursor = cursor.plusMonths(1);
        }

        for (Sale sale : sales) {
            if (sale.getPaymentStatus() == PaymentStatus.CANCELLED || sale.getSaleDate() == null) {
                continue;
            }
            YearMonth ym = YearMonth.from(sale.getSaleDate());
            MonthlyAccumulator acc = buckets.get(ym);
            if (acc != null) {
                acc.salesCount++;
                if (sale.getPaymentStatus() == PaymentStatus.PAID && sale.getSalePrice() != null) {
                    acc.revenue = acc.revenue.add(sale.getSalePrice());
                }
            }
        }

        List<MonthlyTrendPoint> result = new ArrayList<>();
        for (Map.Entry<YearMonth, MonthlyAccumulator> entry : buckets.entrySet()) {
            YearMonth ym = entry.getKey();
            MonthlyAccumulator acc = entry.getValue();
            result.add(new MonthlyTrendPoint(
                    ym.format(MONTH_KEY_FMT),
                    ym.format(MONTH_LABEL_FMT),
                    acc.salesCount,
                    acc.revenue
            ));
        }
        return result;
    }

    private List<PropertyStatusBreakdownItem> buildPropertyStatusBreakdown(
            long available,
            long pending,
            long sold) {
        return List.of(
                new PropertyStatusBreakdownItem(PropertyStatus.AVAILABLE, available),
                new PropertyStatusBreakdownItem(PropertyStatus.PENDING, pending),
                new PropertyStatusBreakdownItem(PropertyStatus.SOLD, sold)
        );
    }

    private static class MonthlyAccumulator {
        private long salesCount = 0L;
        private BigDecimal revenue = BigDecimal.ZERO;
    }
}
