package com.hyundai.dms.module.sales.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class QuotationDto {

    private Long id;
    private Long leadId;
    private String customerName;
    private String modelInterested;
    private BigDecimal listPrice;
    private BigDecimal discountAmount;
    private BigDecimal discountPercent;
    private BigDecimal finalPrice;
    private String status;
    private LocalDate validUntil;
    private Long approvedById;
    private String approvedByUsername;
    private String approvalRemarks;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
