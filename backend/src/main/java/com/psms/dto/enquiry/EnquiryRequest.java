package com.psms.dto.enquiry;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Validated request payload submitted by public visitors from property details or contact forms.
 */
public class EnquiryRequest {

    private Long propertyId;

    @NotBlank(message = "Your full name is required")
    @Size(min = 2, max = 120, message = "Name must be between 2 and 120 characters")
    private String visitorName;

    @NotBlank(message = "Email address is required")
    @Email(message = "Please enter a valid email address")
    @Size(max = 150, message = "Email must not exceed 150 characters")
    private String visitorEmail;

    @NotBlank(message = "Phone number is required")
    @Pattern(
        regexp = "^[0-9+\\-()\\s]{7,25}$",
        message = "Please enter a valid phone number (7 to 25 characters)"
    )
    private String visitorPhone;

    @NotBlank(message = "Please enter your enquiry message")
    @Size(min = 10, max = 2000, message = "Message must be between 10 and 2000 characters")
    private String message;

    public Long getPropertyId() {
        return propertyId;
    }

    public void setPropertyId(Long propertyId) {
        this.propertyId = propertyId;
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
}
