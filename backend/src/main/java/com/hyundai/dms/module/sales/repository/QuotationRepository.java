package com.hyundai.dms.module.sales.repository;

import com.hyundai.dms.module.sales.entity.Quotation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface QuotationRepository extends JpaRepository<Quotation, Long>, JpaSpecificationExecutor<Quotation> {

    Optional<Quotation> findByLeadId(Long leadId);

    boolean existsByLeadId(Long leadId);
}
