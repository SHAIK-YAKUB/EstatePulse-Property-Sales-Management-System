package com.psms.controller;

import com.psms.dto.common.MessageResponse;
import com.psms.dto.common.PagedResponse;
import com.psms.dto.enquiry.EnquiryResponse;
import com.psms.dto.enquiry.EnquiryStatusUpdateRequest;
import com.psms.entity.EnquiryStatus;
import com.psms.service.EnquiryService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * JWT-protected admin REST endpoints for viewing, updating, and deleting visitor enquiries.
 */
@RestController
@RequestMapping("/api/enquiries")
public class EnquiryController {

    private final EnquiryService enquiryService;

    public EnquiryController(EnquiryService enquiryService) {
        this.enquiryService = enquiryService;
    }

    @GetMapping
    public ResponseEntity<PagedResponse<EnquiryResponse>> getEnquiries(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) EnquiryStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(enquiryService.getEnquiries(search, status, page, size));
    }

    @GetMapping("/{id}")
    public ResponseEntity<EnquiryResponse> getEnquiryById(@PathVariable Long id) {
        return ResponseEntity.ok(enquiryService.getEnquiryById(id));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<EnquiryResponse> updateEnquiryStatus(
            @PathVariable Long id,
            @Valid @RequestBody EnquiryStatusUpdateRequest request) {
        return ResponseEntity.ok(enquiryService.updateEnquiryStatus(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<MessageResponse> deleteEnquiry(@PathVariable Long id) {
        return ResponseEntity.ok(enquiryService.deleteEnquiry(id));
    }
}
