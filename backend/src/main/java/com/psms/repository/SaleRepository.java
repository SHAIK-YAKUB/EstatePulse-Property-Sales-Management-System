package com.psms.repository;

import com.psms.entity.PaymentStatus;
import com.psms.entity.Sale;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/**
 * Spring Data JPA repository for managing Sale transactions and analytics aggregations.
 */
public interface SaleRepository extends JpaRepository<Sale, Long>, JpaSpecificationExecutor<Sale> {

    @Override
    @EntityGraph(attributePaths = {"property", "customer", "recordedBy"})
    Page<Sale> findAll(Specification<Sale> spec, Pageable pageable);

    @EntityGraph(attributePaths = {"property", "customer", "recordedBy"})
    Optional<Sale> findWithDetailsById(Long id);

    boolean existsByPropertyId(Long propertyId);

    boolean existsByCustomerId(Long customerId);

    boolean existsByPropertyIdAndPaymentStatusIn(Long propertyId, Collection<PaymentStatus> statuses);

    boolean existsByPropertyIdAndPaymentStatusInAndIdNot(
            Long propertyId,
            Collection<PaymentStatus> statuses,
            Long id);

    List<Sale> findByPropertyIdAndIdNot(Long propertyId, Long id);

    List<Sale> findByPropertyId(Long propertyId);

    @EntityGraph(attributePaths = {"property", "customer", "recordedBy"})
    List<Sale> findByCustomerIdOrderBySaleDateDescCreatedAtDesc(Long customerId);

    @EntityGraph(attributePaths = {"property", "customer", "recordedBy"})
    List<Sale> findTop5ByOrderBySaleDateDescCreatedAtDesc();

    @EntityGraph(attributePaths = {"property", "customer", "recordedBy"})
    List<Sale> findBySaleDateBetweenOrderBySaleDateAsc(LocalDate startDate, LocalDate endDate);

    long countByPaymentStatus(PaymentStatus paymentStatus);

    long countByPaymentStatusIn(Collection<PaymentStatus> statuses);

    @Query("SELECT COALESCE(SUM(s.salePrice), 0) FROM Sale s WHERE s.paymentStatus IN :statuses")
    BigDecimal sumSalePriceByPaymentStatusIn(@Param("statuses") Collection<PaymentStatus> statuses);
}
