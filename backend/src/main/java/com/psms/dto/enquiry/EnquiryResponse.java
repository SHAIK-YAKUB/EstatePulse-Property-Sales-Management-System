package com.psms.dto.enquiry;

import com.psms.entity.Enquiry;
import com.psms.entity.EnquiryStatus;
import com.psms.entity.Property;
import com.psms.entity.PropertyStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Admin-facing JSON payload for viewing and managing visitor enquiries.
 */
public class EnquiryResponse {

    private Long id;
    private Long propertyId;
    private String propertyTitle;
    private String propertyLocation;
    private BigDecimal propertyPrice;
    private PropertyStatus propertyStatus;
    private String visitorName;
    private String visitorEmail;
    private String visitorPhone;
    private String message;
    private EnquiryStatus status;
    private String adminNotes;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static EnquiryResponse fromEntity(Enquiry enquiry) {
        EnquiryResponse dto = new EnquiryResponse();
        dto.setId(enquiry.getId());

        Property property = enquiry.getProperty();
        if (property != null) {
            dto.setPropertyId(property.getId());
            dto.setPropertyTitle(property.getTitle());
            dto.setPropertyLocation(property.getLocation());
            dto.setPropertyPrice(property.getPrice());
            dto.setPropertyStatus(property.getStatus());
        }

        dto.setVisitorName(enquiry.getVisitorName());
        dto.setVisitorEmail(enquiry.getVisitorEmail());
        dto.setVisitorPhone(enquiry.getVisitorPhone());
        dto.setMessage(enquiry.getMessage());
        dto.setStatus(enquiry.getStatus());
        dto.setAdminNotes(enquiry.getAdminNotes());
        dto.setCreatedAt(enquiry.getCreatedAt());
        dto.setUpdatedAt(enquiry.getUpdatedAt());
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

    public BigDecimal getPropertyPrice() {
        return propertyPrice;
    }

    public void setPropertyPrice(BigDecimal propertyPrice) {
        this.propertyPrice = propertyPrice;
    }

    public PropertyStatus getPropertyStatus() {
        return propertyStatus;
    }

    public void setPropertyStatus(PropertyStatus propertyStatus) {
        this.propertyStatus = propertyStatus;
    }

    public String getVisitorName() {
        return visitorName;
    }

    public void setVisitorName(String visitorName) {
        this.visitorName = visitorName;
    }

    public String getVisitorEmail() {
        return visitorEmail;
    }

    public void setVisitorEmail(String visitorEmail) {
        this.visitorEmail = visitorEmail;
    }

    public String getVisitorPhone() {
        return visitorPhone;
    }

    public void setVisitorPhone(String visitorPhone) {
        this.visitorPhone = visitorPhone;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public EnquiryStatus getStatus() {
        return status;
    }

    public void setStatus(EnquiryStatus status) {
        this.status = status;
    }

    public String getAdminNotes() {
        return adminNotes;
    }

    public void setAdminNotes(String adminNotes) {
        this.adminNotes = adminNotes;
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
