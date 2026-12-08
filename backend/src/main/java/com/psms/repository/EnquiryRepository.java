package com.psms.repository;

import com.psms.entity.Enquiry;
import com.psms.entity.EnquiryStatus;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/**
 * Spring Data JPA repository for managing visitor enquiries.
 */
public interface EnquiryRepository extends JpaRepository<Enquiry, Long>, JpaSpecificationExecutor<Enquiry> {

    @Override
    @EntityGraph(attributePaths = {"property"})
    Page<Enquiry> findAll(Specification<Enquiry> spec, Pageable pageable);

    @EntityGraph(attributePaths = {"property"})
    Optional<Enquiry> findWithPropertyById(Long id);

    long countByStatus(EnquiryStatus status);

    @Modifying
    @Query("UPDATE Enquiry e SET e.property = null WHERE e.property.id = :propertyId")
    void detachProperty(@Param("propertyId") Long propertyId);
}
