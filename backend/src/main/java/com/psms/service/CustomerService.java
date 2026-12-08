package com.psms.service;

import com.psms.dto.common.MessageResponse;
import com.psms.dto.common.PagedResponse;
import com.psms.dto.customer.CustomerRequest;
import com.psms.dto.customer.CustomerResponse;
import com.psms.entity.Customer;
import com.psms.exception.BadRequestException;
import com.psms.exception.ResourceNotFoundException;
import com.psms.repository.CustomerRepository;
import com.psms.repository.SaleRepository;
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

/**
 * Business logic for creating, searching, updating, and deleting customer records.
 */
@Service
public class CustomerService {

    private static final Set<String> ALLOWED_SORT_FIELDS =
            Set.of("createdAt", "updatedAt", "fullName", "email", "city");

    private final CustomerRepository customerRepository;
    private final SaleRepository saleRepository;

    public CustomerService(CustomerRepository customerRepository, SaleRepository saleRepository) {
        this.customerRepository = customerRepository;
        this.saleRepository = saleRepository;
    }

    @Transactional
    public CustomerResponse createCustomer(CustomerRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        if (customerRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new BadRequestException("A customer with this email already exists.");
        }

        Customer customer = new Customer();
        applyRequest(customer, request, normalizedEmail);

        Customer saved = customerRepository.save(customer);
        return CustomerResponse.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public PagedResponse<CustomerResponse> getCustomers(
            String search,
            String city,
            int page,
            int size,
            String sortBy,
            String sortDir) {

        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 100);
        String safeSortField = ALLOWED_SORT_FIELDS.contains(sortBy) ? sortBy : "createdAt";
        Sort.Direction direction = "asc".equalsIgnoreCase(sortDir) ? Sort.Direction.ASC : Sort.Direction.DESC;

        Pageable pageable = PageRequest.of(safePage, safeSize, Sort.by(direction, safeSortField));
        Specification<Customer> spec = buildSearchSpec(search, city);

        Page<CustomerResponse> mapped = customerRepository.findAll(spec, pageable)
                .map(CustomerResponse::fromEntity);

        return PagedResponse.fromPage(mapped);
    }

    @Transactional(readOnly = true)
    public CustomerResponse getCustomerById(Long id) {
        Customer customer = findCustomerOrThrow(id);
        return CustomerResponse.fromEntity(customer);
    }

    @Transactional
    public CustomerResponse updateCustomer(Long id, CustomerRequest request) {
        Customer customer = findCustomerOrThrow(id);
        String normalizedEmail = request.getEmail().trim().toLowerCase();

        if (customerRepository.existsByEmailIgnoreCaseAndIdNot(normalizedEmail, id)) {
            throw new BadRequestException("Another customer with this email already exists.");
        }

        applyRequest(customer, request, normalizedEmail);
        Customer saved = customerRepository.save(customer);
        return CustomerResponse.fromEntity(saved);
    }

    @Transactional
    public MessageResponse deleteCustomer(Long id) {
        Customer customer = findCustomerOrThrow(id);
        if (saleRepository.existsByCustomerId(id)) {
            throw new BadRequestException(
                    "Cannot delete this customer because they have linked sale transactions.");
        }
        customerRepository.delete(customer);
        customerRepository.flush();
        return new MessageResponse("Customer deleted successfully.");
    }

    private Customer findCustomerOrThrow(Long id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with id: " + id));
    }

    private void applyRequest(Customer customer, CustomerRequest request, String normalizedEmail) {
        customer.setFullName(request.getFullName().trim());
        customer.setEmail(normalizedEmail);
        customer.setPhone(request.getPhone().trim());
        customer.setAlternatePhone(trimToNull(request.getAlternatePhone()));
        customer.setAddress(trimToNull(request.getAddress()));
        customer.setCity(trimToNull(request.getCity()));
        customer.setState(trimToNull(request.getState()));
        customer.setCountry(trimToNull(request.getCountry()));
        customer.setNotes(trimToNull(request.getNotes()));
    }

    private Specification<Customer> buildSearchSpec(String search, String city) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (search != null && !search.isBlank()) {
                String pattern = "%" + search.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("fullName")), pattern),
                        cb.like(cb.lower(root.get("email")), pattern),
                        cb.like(cb.lower(root.get("phone")), pattern)
                ));
            }

            if (city != null && !city.isBlank()) {
                String cityPattern = "%" + city.trim().toLowerCase() + "%";
                predicates.add(cb.like(cb.lower(root.get("city")), cityPattern));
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
