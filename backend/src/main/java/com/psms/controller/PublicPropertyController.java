package com.psms.controller;

import com.psms.dto.common.PagedResponse;
import com.psms.dto.property.PublicPropertyResponse;
import com.psms.entity.PropertyType;
import com.psms.service.PublicPropertyService;
import java.math.BigDecimal;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Public unauthenticated REST endpoints for browsing available properties.
 */
@RestController
@RequestMapping("/api/public/properties")
public class PublicPropertyController {

    private final PublicPropertyService publicPropertyService;

    public PublicPropertyController(PublicPropertyService publicPropertyService) {
        this.publicPropertyService = publicPropertyService;
    }

    @GetMapping
    public ResponseEntity<PagedResponse<PublicPropertyResponse>> getAvailableProperties(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) PropertyType propertyType,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "9") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {
        return ResponseEntity.ok(
                publicPropertyService.getAvailableProperties(
                        search, propertyType, minPrice, maxPrice, page, size, sortBy, sortDir
                )
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<PublicPropertyResponse> getAvailablePropertyById(@PathVariable Long id) {
        return ResponseEntity.ok(publicPropertyService.getAvailablePropertyById(id));
    }
}
