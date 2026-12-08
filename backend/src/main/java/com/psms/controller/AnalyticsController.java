package com.psms.controller;

import com.psms.dto.analytics.DashboardSummaryResponse;
import com.psms.dto.analytics.SalesReportResponse;
import com.psms.service.AnalyticsService;
import java.time.LocalDate;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * JWT-protected REST endpoints for dashboard metrics and sales performance reports.
 */
@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    public AnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardSummaryResponse> getDashboardSummary(
            @RequestParam(defaultValue = "6") int months) {
        return ResponseEntity.ok(analyticsService.getDashboardSummary(months));
    }

    @GetMapping("/reports")
    public ResponseEntity<SalesReportResponse> getSalesReport(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(defaultValue = "6") int months) {
        return ResponseEntity.ok(analyticsService.getSalesReport(startDate, endDate, months));
    }
}
