package com.hyundai.dms.module.sales.controller;

import com.hyundai.dms.common.ApiResponse;
import com.hyundai.dms.common.PageResponse;
import com.hyundai.dms.common.filter.FilterRequest;
import com.hyundai.dms.module.sales.dto.CreateQuotationRequest;
import com.hyundai.dms.module.sales.dto.QuotationDecisionRequest;
import com.hyundai.dms.module.sales.dto.QuotationDto;
import com.hyundai.dms.module.sales.service.QuotationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/sales/quotations")
@RequiredArgsConstructor
@Tag(name = "Quotation Management", description = "Sales quotations with discount approval workflow")
public class QuotationController {

    private final QuotationService quotationService;

    @GetMapping
    @Operation(summary = "List quotations", description = "Paginated, filtered quotation list")
    public ResponseEntity<ApiResponse<PageResponse<QuotationDto>>> listQuotations(FilterRequest filterRequest) {
        PageResponse<QuotationDto> response = quotationService.listQuotations(filterRequest);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PostMapping("/filter")
    @Operation(summary = "Filter quotations", description = "POST-based paginated, filtered quotation list")
    public ResponseEntity<ApiResponse<PageResponse<QuotationDto>>> filterQuotations(
            @RequestBody FilterRequest filterRequest) {
        PageResponse<QuotationDto> response = quotationService.listQuotations(filterRequest);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get quotation by ID")
    public ResponseEntity<ApiResponse<QuotationDto>> getQuotationById(@PathVariable Long id) {
        QuotationDto quotation = quotationService.getQuotationById(id);
        return ResponseEntity.ok(ApiResponse.success(quotation));
    }

    @PostMapping
    @Operation(summary = "Create quotation", description = "Discount > 2% auto-creates PENDING_APPROVAL and notifies MANAGER_VIEWER")
    public ResponseEntity<ApiResponse<QuotationDto>> createQuotation(
            @Valid @RequestBody CreateQuotationRequest request) {
        QuotationDto quotation = quotationService.createQuotation(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(quotation));
    }

    @PatchMapping("/{id}/decision")
    @Operation(summary = "Approve or reject quotation", description = "MANAGER_VIEWER only — decision: APPROVED or REJECTED")
    public ResponseEntity<ApiResponse<QuotationDto>> decideQuotation(
            @PathVariable Long id, @Valid @RequestBody QuotationDecisionRequest request) {
        QuotationDto quotation = quotationService.approveOrReject(id, request);
        return ResponseEntity.ok(ApiResponse.success(quotation));
    }
}
