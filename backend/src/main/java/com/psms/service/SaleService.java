package com.psms.service;

import com.psms.dto.common.MessageResponse;
import com.psms.dto.common.PagedResponse;
import com.psms.dto.sale.SaleRequest;
import com.psms.dto.sale.SaleResponse;
import com.psms.dto.sale.UpdatePaymentStatusRequest;
import com.psms.entity.Customer;
import com.psms.entity.PaymentStatus;
import com.psms.entity.Property;
import com.psms.entity.PropertyStatus;
import com.psms.entity.Sale;
import com.psms.entity.User;
import com.psms.exception.BadRequestException;
import com.psms.exception.ResourceNotFoundException;
import com.psms.repository.CustomerRepository;
import com.psms.repository.PropertyRepository;
import com.psms.repository.SaleRepository;
import com.psms.repository.UserRepository;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.EnumSet;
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
 * Transactional business logic for property sales and automatic property status synchronization.
 */
@Service
public class SaleService {

    private static final Set<PaymentStatus> ACTIVE_PAYMENT_STATUSES =
            EnumSet.of(PaymentStatus.PENDING, PaymentStatus.PARTIAL, PaymentStatus.PAID);

    private static final Set<String> ALLOWED_SORT_FIELDS =
            Set.of("saleDate", "salePrice", "createdAt", "updatedAt", "paymentStatus");

    private final SaleRepository saleRepository;
    private final PropertyRepository propertyRepository;
    private final CustomerRepository customerRepository;
    private final UserRepository userRepository;

    public SaleService(
            SaleRepository saleRepository,
            PropertyRepository propertyRepository,
            CustomerRepository customerRepository,
            UserRepository userRepository) {
        this.saleRepository = saleRepository;
        this.propertyRepository = propertyRepository;
        this.customerRepository = customerRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public SaleResponse createSale(SaleRequest request, String userEmail) {
        Property property = findPropertyOrThrow(request.getPropertyId());
        Customer customer = findCustomerOrThrow(request.getCustomerId());
        User recorder = userRepository.findByEmailIgnoreCase(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated user not found."));

        if (property.getStatus() == PropertyStatus.SOLD) {
            throw new BadRequestException("This property is already SOLD and cannot be sold again.");
        }

        PaymentStatus requestedStatus = request.getPaymentStatus();
        if (requestedStatus != PaymentStatus.CANCELLED
                && saleRepository.existsByPropertyIdAndPaymentStatusIn(
                        property.getId(), ACTIVE_PAYMENT_STATUSES)) {
            throw new BadRequestException("This property already has an active sale transaction.");
        }

        Sale sale = new Sale();
        sale.setProperty(property);
        sale.setCustomer(customer);
        sale.setRecordedBy(recorder);
        sale.setSalePrice(request.getSalePrice());
        sale.setSaleDate(request.getSaleDate());
        sale.setPaymentStatus(requestedStatus);
        sale.setPaymentMethod(trimToNull(request.getPaymentMethod()));
        sale.setNotes(trimToNull(request.getNotes()));

        Sale saved = saleRepository.saveAndFlush(sale);
        syncPropertyStatus(property);

        return SaleResponse.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public PagedResponse<SaleResponse> getSales(
            String search,
            PaymentStatus paymentStatus,
            Long customerId,
            LocalDate startDate,
            LocalDate endDate,
            int page,
            int size,
            String sortBy,
            String sortDir) {

        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 100);
        String safeSortField = ALLOWED_SORT_FIELDS.contains(sortBy) ? sortBy : "saleDate";
        Sort.Direction direction = "asc".equalsIgnoreCase(sortDir) ? Sort.Direction.ASC : Sort.Direction.DESC;

        Pageable pageable = PageRequest.of(
                safePage,
                safeSize,
                Sort.by(direction, safeSortField).and(Sort.by(Sort.Direction.DESC, "createdAt"))
        );

        Specification<Sale> spec = buildSearchSpec(search, paymentStatus, customerId, startDate, endDate);
        Page<SaleResponse> mapped = saleRepository.findAll(spec, pageable)
                .map(SaleResponse::fromEntity);

        return PagedResponse.fromPage(mapped);
    }

    @Transactional(readOnly = true)
    public SaleResponse getSaleById(Long id) {
        Sale sale = findSaleOrThrow(id);
        return SaleResponse.fromEntity(sale);
    }

    @Transactional(readOnly = true)
    public List<SaleResponse> getSalesByCustomer(Long customerId) {
        findCustomerOrThrow(customerId);
        return saleRepository.findByCustomerIdOrderBySaleDateDescCreatedAtDesc(customerId)
                .stream()
                .map(SaleResponse::fromEntity)
                .toList();
    }

    @Transactional
    public SaleResponse updateSale(Long id, SaleRequest request) {
        Sale sale = findSaleOrThrow(id);
        Property previousProperty = sale.getProperty();
        Property targetProperty = findPropertyOrThrow(request.getPropertyId());
        Customer customer = findCustomerOrThrow(request.getCustomerId());
        PaymentStatus newStatus = request.getPaymentStatus();

        boolean propertyChanged = !previousProperty.getId().equals(targetProperty.getId());
        if (propertyChanged && targetProperty.getStatus() == PropertyStatus.SOLD) {
            throw new BadRequestException("Target property is already SOLD and cannot be assigned.");
        }

        if (!propertyChanged
                && sale.getPaymentStatus() == PaymentStatus.CANCELLED
                && targetProperty.getStatus() == PropertyStatus.SOLD) {
            throw new BadRequestException("This property is already SOLD and cannot reactivate this sale.");
        }

        if (newStatus != PaymentStatus.CANCELLED
                && saleRepository.existsByPropertyIdAndPaymentStatusInAndIdNot(
                        targetProperty.getId(), ACTIVE_PAYMENT_STATUSES, sale.getId())) {
            throw new BadRequestException("This property already has another active sale transaction.");
        }

        sale.setProperty(targetProperty);
        sale.setCustomer(customer);
        sale.setSalePrice(request.getSalePrice());
        sale.setSaleDate(request.getSaleDate());
        sale.setPaymentStatus(newStatus);
        sale.setPaymentMethod(trimToNull(request.getPaymentMethod()));
        sale.setNotes(trimToNull(request.getNotes()));

        Sale saved = saleRepository.saveAndFlush(sale);

        if (propertyChanged) {
            syncPropertyStatus(previousProperty);
        }
        syncPropertyStatus(targetProperty);

        return SaleResponse.fromEntity(saved);
    }

    @Transactional
    public SaleResponse updatePaymentStatus(Long id, UpdatePaymentStatusRequest request) {
        Sale sale = findSaleOrThrow(id);
        Property property = sale.getProperty();
        PaymentStatus newStatus = request.getPaymentStatus();

        if (sale.getPaymentStatus() == PaymentStatus.CANCELLED
                && newStatus != PaymentStatus.CANCELLED
                && property.getStatus() == PropertyStatus.SOLD) {
            throw new BadRequestException("This property is already SOLD and cannot reactivate this sale.");
        }

        if (newStatus != PaymentStatus.CANCELLED
                && saleRepository.existsByPropertyIdAndPaymentStatusInAndIdNot(
                        property.getId(), ACTIVE_PAYMENT_STATUSES, sale.getId())) {
            throw new BadRequestException("This property already has another active sale transaction.");
        }

        sale.setPaymentStatus(newStatus);
        if (request.getNotes() != null) {
            sale.setNotes(trimToNull(request.getNotes()));
        }

        Sale saved = saleRepository.saveAndFlush(sale);
        syncPropertyStatus(property);

        return SaleResponse.fromEntity(saved);
    }

    @Transactional
    public MessageResponse deleteSale(Long id) {
        Sale sale = findSaleOrThrow(id);
        Property property = sale.getProperty();

        saleRepository.delete(sale);
        saleRepository.flush();
        syncPropertyStatus(property);

        return new MessageResponse("Sale transaction deleted successfully.");
    }

    private void syncPropertyStatus(Property property) {
        List<Sale> salesForProperty = saleRepository.findByPropertyId(property.getId());

        PropertyStatus derivedStatus = PropertyStatus.AVAILABLE;
        for (Sale s : salesForProperty) {
            if (s.getPaymentStatus() == PaymentStatus.PAID) {
                derivedStatus = PropertyStatus.SOLD;
                break;
            }
            if (s.getPaymentStatus() == PaymentStatus.PENDING
                    || s.getPaymentStatus() == PaymentStatus.PARTIAL) {
                derivedStatus = PropertyStatus.PENDING;
            }
        }

        property.setStatus(derivedStatus);
        propertyRepository.save(property);
    }

    private Sale findSaleOrThrow(Long id) {
        return saleRepository.findWithDetailsById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sale transaction not found with id: " + id));
    }

    private Property findPropertyOrThrow(Long id) {
        return propertyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found with id: " + id));
    }

    private Customer findCustomerOrThrow(Long id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with id: " + id));
    }

    private Specification<Sale> buildSearchSpec(
            String search,
            PaymentStatus paymentStatus,
            Long customerId,
            LocalDate startDate,
            LocalDate endDate) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (search != null && !search.isBlank()) {
                String pattern = "%" + search.trim().toLowerCase() + "%";
                var propertyJoin = root.join("property", JoinType.LEFT);
                var customerJoin = root.join("customer", JoinType.LEFT);
                predicates.add(cb.or(
                        cb.like(cb.lower(propertyJoin.get("title")), pattern),
                        cb.like(cb.lower(propertyJoin.get("location")), pattern),
                        cb.like(cb.lower(customerJoin.get("fullName")), pattern),
                        cb.like(cb.lower(customerJoin.get("email")), pattern),
                        cb.like(cb.lower(root.get("paymentMethod")), pattern)
                ));
            }

            if (paymentStatus != null) {
                predicates.add(cb.equal(root.get("paymentStatus"), paymentStatus));
            }

            if (customerId != null) {
                predicates.add(cb.equal(root.get("customer").get("id"), customerId));
            }

            if (startDate != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("saleDate"), startDate));
            }

            if (endDate != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("saleDate"), endDate));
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
