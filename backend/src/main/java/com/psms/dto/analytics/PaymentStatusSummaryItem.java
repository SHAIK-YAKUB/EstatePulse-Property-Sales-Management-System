package com.psms.dto.analytics;

import com.psms.entity.PaymentStatus;
import java.math.BigDecimal;

/**
 * Represents transaction count and value grouped by payment status.
 */
public class PaymentStatusSummaryItem {

    private PaymentStatus paymentStatus;
    private long count;
    private BigDecimal totalAmount;

    public PaymentStatusSummaryItem() {
    }

    public PaymentStatusSummaryItem(PaymentStatus paymentStatus, long count, BigDecimal totalAmount) {
        this.paymentStatus = paymentStatus;
        this.count = count;
        this.totalAmount = totalAmount;
    }

    public PaymentStatus getPaymentStatus() {
        return paymentStatus;
    }

    public void setPaymentStatus(PaymentStatus paymentStatus) {
        this.paymentStatus = paymentStatus;
    }

    public long getCount() {
        return count;
    }

    public void setCount(long count) {
        this.count = count;
    }

    public BigDecimal getTotalAmount() {
        return totalAmount;
    }

    public void setTotalAmount(BigDecimal totalAmount) {
        this.totalAmount = totalAmount;
    }
}
