package com.psms.dto.enquiry;

import com.psms.entity.EnquiryStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Admin request payload for updating an enquiry status and optional internal notes.
 */
public class EnquiryStatusUpdateRequest {

    @NotNull(message = "Enquiry status is required")
    private EnquiryStatus status;

    @Size(max = 2000, message = "Admin notes must not exceed 2000 characters")
    private String adminNotes;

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
}
