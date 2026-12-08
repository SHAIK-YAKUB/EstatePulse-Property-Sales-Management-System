package com.psms.service;

import com.psms.dto.common.PagedResponse;
import com.psms.dto.property.PublicPropertyResponse;
import com.psms.entity.Property;
import com.psms.entity.PropertyStatus;
import com.psms.entity.PropertyType;
import com.psms.exception.ResourceNotFoundException;
import com.psms.repository.PropertyRepository;
import jakarta.persistence.criteria.Predicate;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Serves public-safe AVAILABLE property listings without exposing internal admin details.
 */
@Service
public class PublicPropertyService {

    private static final Set<String> ALLOWED_SORT_FIELDS =
            Set.of("createdAt", "price", "area", "title");

    private final PropertyRepository propertyRepository;

    public PublicPropertyService(PropertyRepository propertyRepository) {
        this.propertyRepository = propertyRepository;
    }

    @Transactional(readOnly = true)
    public PagedResponse<PublicPropertyResponse> getAvailableProperties(
            String search,
            PropertyType propertyType,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            int page,
            int size,
            String sortBy,
            String sortDir) {

        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 50);
        String safeSortField = ALLOWED_SORT_FIELDS.contains(sortBy) ? sortBy : "createdAt";
        Sort.Direction direction = "asc".equalsIgnoreCase(sortDir) ? Sort.Direction.ASC : Sort.Direction.DESC;

        Pageable pageable = PageRequest.of(safePage, safeSize, Sort.by(direction, safeSortField));
        Specification<Property> spec = buildPublicSpec(search, propertyType, minPrice, maxPrice);

        Page<PublicPropertyResponse> mapped = propertyRepository.findAll(spec, pageable)
                .map(PublicPropertyResponse::fromEntity);

        return PagedResponse.fromPage(mapped);
    }

    @Transactional(readOnly = true)
    public PublicPropertyResponse getAvailablePropertyById(Long id) {
        Property property = propertyRepository.findById(id)
                .filter(p -> p.getStatus() == PropertyStatus.AVAILABLE)
                .orElseThrow(() -> new ResourceNotFoundException("Available property not found with id: " + id));
        return PublicPropertyResponse.fromEntity(property);
    }

    private Specification<Property> buildPublicSpec(
            String search,
            PropertyType propertyType,
            BigDecimal minPrice,
            BigDecimal maxPrice) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.equal(root.get("status"), PropertyStatus.AVAILABLE));

            if (search != null && !search.isBlank()) {
                String pattern = "%" + search.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("title")), pattern),
                        cb.like(cb.lower(root.get("location")), pattern),
                        cb.like(cb.lower(root.get("address")), pattern)
                ));
            }

            if (propertyType != null) {
                predicates.add(cb.equal(root.get("propertyType"), propertyType));
            }

            if (minPrice != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("price"), minPrice));
            }

            if (maxPrice != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("price"), maxPrice));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
