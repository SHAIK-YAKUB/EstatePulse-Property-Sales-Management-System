package com.psms.dto.sale;

import com.psms.entity.Customer;
import com.psms.entity.PaymentStatus;
import com.psms.entity.Property;
import com.psms.entity.PropertyStatus;
import com.psms.entity.PropertyType;
import com.psms.entity.Sale;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Clean JSON representation of a Sale transaction with linked property and customer summaries.
 */
public class SaleResponse {

    private Long id;
    private Long propertyId;
    private String propertyTitle;
    private String propertyLocation;
    private PropertyType propertyType;
    private PropertyStatus propertyStatus;
    private Long customerId;
    private String customerName;
    private String customerEmail;
    private String customerPhone;
    private Long recordedById;
    private String recordedByName;
    private BigDecimal salePrice;
    private LocalDate saleDate;
    private PaymentStatus paymentStatus;
    private String paymentMethod;
    private String notes;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static SaleResponse fromEntity(Sale sale) {
        SaleResponse dto = new SaleResponse();
        dto.setId(sale.getId());

        Property property = sale.getProperty();
        if (property != null) {
            dto.setPropertyId(property.getId());
            dto.setPropertyTitle(property.getTitle());
            dto.setPropertyLocation(property.getLocation());
            dto.setPropertyType(property.getPropertyType());
            dto.setPropertyStatus(property.getStatus());
        }

        Customer customer = sale.getCustomer();
        if (customer != null) {
            dto.setCustomerId(customer.getId());
            dto.setCustomerName(customer.getFullName());
            dto.setCustomerEmail(customer.getEmail());
            dto.setCustomerPhone(customer.getPhone());
        }

        if (sale.getRecordedBy() != null) {
            dto.setRecordedById(sale.getRecordedBy().getId());
            dto.setRecordedByName(sale.getRecordedBy().getFullName());
        }

        dto.setSalePrice(sale.getSalePrice());
        dto.setSaleDate(sale.getSaleDate());
        dto.setPaymentStatus(sale.getPaymentStatus());
        dto.setPaymentMethod(sale.getPaymentMethod());
        dto.setNotes(sale.getNotes());
        dto.setCreatedAt(sale.getCreatedAt());
        dto.setUpdatedAt(sale.getUpdatedAt());
        return dto;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getPropertyId() {
        return propertyId;
    }

    public void setPropertyId(Long propertyId) {
        this.propertyId = propertyId;
    }

    public String getPropertyTitle() {
        return propertyTitle;
    }

    public void setPropertyTitle(String propertyTitle) {
        this.propertyTitle = propertyTitle;
    }

    public String getPropertyLocation() {
        return propertyLocation;
    }

    public void setPropertyLocation(String propertyLocation) {
        this.propertyLocation = propertyLocation;
    }

    public PropertyType getPropertyType() {
        return propertyType;
    }

    public void setPropertyType(PropertyType propertyType) {
        this.propertyType = propertyType;
    }

    public PropertyStatus getPropertyStatus() {
        return propertyStatus;
    }

    public void setPropertyStatus(PropertyStatus propertyStatus) {
        this.propertyStatus = propertyStatus;
    }

    public Long getCustomerId() {
        return customerId;
    }

    public void setCustomerId(Long customerId) {
        this.customerId = customerId;
    }

    public String getCustomerName() {
        return customerName;
    }

    public void setCustomerName(String customerName) {
        this.customerName = customerName;
    }

    public String getCustomerEmail() {
        return customerEmail;
    }

    public void setCustomerEmail(String customerEmail) {
        this.customerEmail = customerEmail;
    }

    public String getCustomerPhone() {
        return customerPhone;
    }

    public void setCustomerPhone(String customerPhone) {
        this.customerPhone = customerPhone;
    }

    public Long getRecordedById() {
        return recordedById;
    }

    public void setRecordedById(Long recordedById) {
        this.recordedById = recordedById;
    }

    public String getRecordedByName() {
        return recordedByName;
    }

    public void setRecordedByName(String recordedByName) {
        this.recordedByName = recordedByName;
    }

    public BigDecimal getSalePrice() {
        return salePrice;
    }

    public void setSalePrice(BigDecimal salePrice) {
        this.salePrice = salePrice;
    }

    public LocalDate getSaleDate() {
        return saleDate;
    }

    public void setSaleDate(LocalDate saleDate) {
        this.saleDate = saleDate;
    }

    public PaymentStatus getPaymentStatus() {
        return paymentStatus;
    }

    public void setPaymentStatus(PaymentStatus paymentStatus) {
        this.paymentStatus = paymentStatus;
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }

    public void setPaymentMethod(String paymentMethod) {
        this.paymentMethod = paymentMethod;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
