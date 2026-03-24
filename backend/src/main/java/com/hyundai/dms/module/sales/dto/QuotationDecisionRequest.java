package com.hyundai.dms.module.sales.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QuotationDecisionRequest {

    @NotBlank(message = "Decision is required (APPROVED or REJECTED)")
    private String decision;

    private String remarks;
}
