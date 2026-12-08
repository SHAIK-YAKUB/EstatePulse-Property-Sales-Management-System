package com.psms.service;

import com.psms.dto.common.MessageResponse;
import com.psms.dto.common.PagedResponse;
import com.psms.dto.property.PropertyRequest;
import com.psms.dto.property.PropertyResponse;
import com.psms.entity.Property;
import com.psms.entity.PropertyStatus;
import com.psms.entity.PropertyType;
import com.psms.entity.User;
import com.psms.exception.BadRequestException;
import com.psms.exception.ResourceNotFoundException;
import com.psms.repository.EnquiryRepository;
import com.psms.repository.PropertyRepository;
import com.psms.repository.SaleRepository;
import com.psms.repository.UserRepository;
import jakarta.persistence.criteria.Predicate;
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
import org.springframework.web.multipart.MultipartFile;

/**
 * Business logic for creating, searching, updating, imaging, and deleting properties.
 */
@Service
public class PropertyService {

    private static final Set<String> ALLOWED_SORT_FIELDS =
            Set.of("createdAt", "updatedAt", "price", "area", "title");

    private final PropertyRepository propertyRepository;
    private final UserRepository userRepository;
    private final SaleRepository saleRepository;
    private final EnquiryRepository enquiryRepository;
    private final FileStorageService fileStorageService;

    public PropertyService(
            PropertyRepository propertyRepository,
            UserRepository userRepository,
            SaleRepository saleRepository,
            EnquiryRepository enquiryRepository,
            FileStorageService fileStorageService) {
        this.propertyRepository = propertyRepository;
        this.userRepository = userRepository;
        this.saleRepository = saleRepository;
        this.enquiryRepository = enquiryRepository;
        this.fileStorageService = fileStorageService;
    }

    @Transactional
    public PropertyResponse createProperty(PropertyRequest request, String userEmail) {
        User creator = userRepository.findByEmailIgnoreCase(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated user not found."));

        Property property = new Property();
        applyRequest(property, request);
        property.setCreatedBy(creator);

        Property saved = propertyRepository.save(property);
        return PropertyResponse.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public PagedResponse<PropertyResponse> getProperties(
            String search,
            PropertyStatus status,
            PropertyType propertyType,
            int page,
            int size,
            String sortBy,
            String sortDir) {

        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 100);
        String safeSortField = ALLOWED_SORT_FIELDS.contains(sortBy) ? sortBy : "createdAt";
        Sort.Direction direction = "asc".equalsIgnoreCase(sortDir) ? Sort.Direction.ASC : Sort.Direction.DESC;

        Pageable pageable = PageRequest.of(safePage, safeSize, Sort.by(direction, safeSortField));
        Specification<Property> spec = buildSearchSpec(search, status, propertyType);

        Page<PropertyResponse> mapped = propertyRepository.findAll(spec, pageable)
                .map(PropertyResponse::fromEntity);

        return PagedResponse.fromPage(mapped);
    }

    @Transactional(readOnly = true)
    public PropertyResponse getPropertyById(Long id) {
        Property property = findPropertyOrThrow(id);
        return PropertyResponse.fromEntity(property);
    }

    @Transactional
    public PropertyResponse updateProperty(Long id, PropertyRequest request) {
        Property property = findPropertyOrThrow(id);
        applyRequest(property, request);
        Property saved = propertyRepository.save(property);
        return PropertyResponse.fromEntity(saved);
    }

    @Transactional
    public PropertyResponse uploadPropertyImage(Long id, MultipartFile file) {
        Property property = findPropertyOrThrow(id);
        String oldImageUrl = property.getImageUrl();
        String newImageUrl = fileStorageService.storePropertyImage(file);

        property.setImageUrl(newImageUrl);
        Property saved = propertyRepository.save(property);

        if (oldImageUrl != null && !oldImageUrl.equals(newImageUrl)) {
            fileStorageService.deleteFileByUrl(oldImageUrl);
        }

        return PropertyResponse.fromEntity(saved);
    }

    @Transactional
    public MessageResponse deleteProperty(Long id) {
        Property property = findPropertyOrThrow(id);
        if (saleRepository.existsByPropertyId(id)) {
            throw new BadRequestException(
                    "Cannot delete this property because it is linked to existing sale records.");
        }
        enquiryRepository.detachProperty(id);
        String imageUrl = property.getImageUrl();

        propertyRepository.delete(property);
        propertyRepository.flush();
        fileStorageService.deleteFileByUrl(imageUrl);

        return new MessageResponse("Property deleted successfully.");
    }

    private Property findPropertyOrThrow(Long id) {
        return propertyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found with id: " + id));
    }

    private void applyRequest(Property property, PropertyRequest request) {
        property.setTitle(request.getTitle().trim());
        property.setDescription(trimToNull(request.getDescription()));
        property.setPropertyType(request.getPropertyType());
        property.setPrice(request.getPrice());
        property.setLocation(request.getLocation().trim());
        property.setAddress(trimToNull(request.getAddress()));
        property.setBedrooms(request.getBedrooms());
        property.setBathrooms(request.getBathrooms());
        property.setArea(request.getArea());
        property.setStatus(request.getStatus() != null ? request.getStatus() : PropertyStatus.AVAILABLE);
    }

    private Specification<Property> buildSearchSpec(
            String search,
            PropertyStatus status,
            PropertyType propertyType) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (search != null && !search.isBlank()) {
                String pattern = "%" + search.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("title")), pattern),
                        cb.like(cb.lower(root.get("location")), pattern),
                        cb.like(cb.lower(root.get("address")), pattern)
                ));
            }

            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }

            if (propertyType != null) {
                predicates.add(cb.equal(root.get("propertyType"), propertyType));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
