package com.psms.repository;

import com.psms.entity.Property;
import com.psms.entity.PropertyStatus;
import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

/**
 * Spring Data JPA repository for managing Property records and dynamic filtered searches.
 */
public interface PropertyRepository extends JpaRepository<Property, Long>, JpaSpecificationExecutor<Property> {

    long countByStatus(PropertyStatus status);

    @EntityGraph(attributePaths = {"createdBy"})
    List<Property> findTop5ByOrderByCreatedAtDesc();
}
