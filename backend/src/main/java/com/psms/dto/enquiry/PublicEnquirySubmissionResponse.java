package com.psms.dto.enquiry;

import java.time.LocalDateTime;

/**
 * Safe confirmation payload returned to public visitors after submitting an enquiry.
 */
public class PublicEnquirySubmissionResponse {

    private Long id;
    private String message;
    private String propertyTitle;
    private LocalDateTime submittedAt;

    public PublicEnquirySubmissionResponse() {
    }

    public PublicEnquirySubmissionResponse(
            Long id,
            String message,
            String propertyTitle,
            LocalDateTime submittedAt) {
        this.id = id;
        this.message = message;
        this.propertyTitle = propertyTitle;
        this.submittedAt = submittedAt;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public String getPropertyTitle() {
        return propertyTitle;
    }

    public void setPropertyTitle(String propertyTitle) {
        this.propertyTitle = propertyTitle;
    }

    public LocalDateTime getSubmittedAt() {
        return submittedAt;
    }

    public void setSubmittedAt(LocalDateTime submittedAt) {
        this.submittedAt = submittedAt;
    }
}
