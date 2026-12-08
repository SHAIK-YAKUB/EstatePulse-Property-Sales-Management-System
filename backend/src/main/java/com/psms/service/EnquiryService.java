package com.psms.service;

import com.psms.dto.common.MessageResponse;
import com.psms.dto.common.PagedResponse;
import com.psms.dto.enquiry.EnquiryRequest;
import com.psms.dto.enquiry.EnquiryResponse;
import com.psms.dto.enquiry.EnquiryStatusUpdateRequest;
import com.psms.dto.enquiry.PublicEnquirySubmissionResponse;
import com.psms.entity.Enquiry;
import com.psms.entity.EnquiryStatus;
import com.psms.entity.Property;
import com.psms.entity.PropertyStatus;
import com.psms.exception.BadRequestException;
import com.psms.exception.ResourceNotFoundException;
import com.psms.repository.EnquiryRepository;
import com.psms.repository.PropertyRepository;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import java.util.ArrayList;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Business logic for public enquiry submission and admin enquiry management.
 */
@Service
public class EnquiryService {

    private final EnquiryRepository enquiryRepository;
    private final PropertyRepository propertyRepository;

    public EnquiryService(
            EnquiryRepository enquiryRepository,
            PropertyRepository propertyRepository) {
        this.enquiryRepository = enquiryRepository;
        this.propertyRepository = propertyRepository;
    }

    @Transactional
    public PublicEnquirySubmissionResponse submitPublicEnquiry(EnquiryRequest request) {
        Property linkedProperty = null;
        if (request.getPropertyId() != null) {
            linkedProperty = propertyRepository.findById(request.getPropertyId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Property not found with id: " + request.getPropertyId()));
            if (linkedProperty.getStatus() != PropertyStatus.AVAILABLE) {
                throw new BadRequestException("Enquiries can only be submitted for available properties.");
            }
        }

        Enquiry enquiry = new Enquiry();
        enquiry.setProperty(linkedProperty);
        enquiry.setVisitorName(request.getVisitorName().trim());
        enquiry.setVisitorEmail(request.getVisitorEmail().trim().toLowerCase());
        enquiry.setVisitorPhone(request.getVisitorPhone().trim());
        enquiry.setMessage(request.getMessage().trim());
        enquiry.setStatus(EnquiryStatus.NEW);

        Enquiry saved = enquiryRepository.save(enquiry);
        return new PublicEnquirySubmissionResponse(
                saved.getId(),
                "Thank you! Your enquiry has been received. Our advisory team will contact you shortly.",
                linkedProperty != null ? linkedProperty.getTitle() : null,
                saved.getCreatedAt()
        );
    }

    @Transactional(readOnly = true)
    public PagedResponse<EnquiryResponse> getEnquiries(
            String search,
            EnquiryStatus status,
            int page,
            int size) {

        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 100);
        Pageable pageable = PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.DESC, "createdAt"));

        Specification<Enquiry> spec = buildSearchSpec(search, status);
        Page<EnquiryResponse> mapped = enquiryRepository.findAll(spec, pageable)
                .map(EnquiryResponse::fromEntity);

        return PagedResponse.fromPage(mapped);
    }

    @Transactional(readOnly = true)
    public EnquiryResponse getEnquiryById(Long id) {
        Enquiry enquiry = findEnquiryOrThrow(id);
        return EnquiryResponse.fromEntity(enquiry);
    }

    @Transactional
    public EnquiryResponse updateEnquiryStatus(Long id, EnquiryStatusUpdateRequest request) {
        Enquiry enquiry = findEnquiryOrThrow(id);
        enquiry.setStatus(request.getStatus());
        if (request.getAdminNotes() != null) {
            String trimmed = request.getAdminNotes().trim();
            enquiry.setAdminNotes(trimmed.isEmpty() ? null : trimmed);
        }
        Enquiry saved = enquiryRepository.save(enquiry);
        return EnquiryResponse.fromEntity(saved);
    }

    @Transactional
    public MessageResponse deleteEnquiry(Long id) {
        Enquiry enquiry = findEnquiryOrThrow(id);
        enquiryRepository.delete(enquiry);
        return new MessageResponse("Enquiry deleted successfully.");
    }

    private Enquiry findEnquiryOrThrow(Long id) {
        return enquiryRepository.findWithPropertyById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Enquiry not found with id: " + id));
    }

    private Specification<Enquiry> buildSearchSpec(String search, EnquiryStatus status) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (search != null && !search.isBlank()) {
                String pattern = "%" + search.trim().toLowerCase() + "%";
                var propertyJoin = root.join("property", JoinType.LEFT);
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("visitorName")), pattern),
                        cb.like(cb.lower(root.get("visitorEmail")), pattern),
                        cb.like(cb.lower(root.get("visitorPhone")), pattern),
                        cb.like(cb.lower(root.get("message")), pattern),
                        cb.like(cb.lower(propertyJoin.get("title")), pattern)
                ));
            }

            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
