package com.psms.controller;

import com.psms.dto.enquiry.EnquiryRequest;
import com.psms.dto.enquiry.PublicEnquirySubmissionResponse;
import com.psms.service.EnquiryService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Public unauthenticated REST endpoint for submitting property and contact enquiries.
 */
@RestController
@RequestMapping("/api/public/enquiries")
public class PublicEnquiryController {

    private final EnquiryService enquiryService;

    public PublicEnquiryController(EnquiryService enquiryService) {
        this.enquiryService = enquiryService;
    }

    @PostMapping
    public ResponseEntity<PublicEnquirySubmissionResponse> submitEnquiry(
            @Valid @RequestBody EnquiryRequest request) {
        PublicEnquirySubmissionResponse response = enquiryService.submitPublicEnquiry(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
}
