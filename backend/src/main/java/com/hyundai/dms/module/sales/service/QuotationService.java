package com.hyundai.dms.module.sales.service;

import com.hyundai.dms.audit.Audited;
import com.hyundai.dms.common.PageResponse;
import com.hyundai.dms.common.PageUtils;
import com.hyundai.dms.common.enums.ActionType;
import com.hyundai.dms.common.enums.RoleName;
import com.hyundai.dms.common.filter.FilterRequest;
import com.hyundai.dms.common.filter.SpecificationBuilder;
import com.hyundai.dms.common.logging.LogExecution;
import com.hyundai.dms.exception.BusinessRuleException;
import com.hyundai.dms.exception.ResourceNotFoundException;
import com.hyundai.dms.module.notification.dto.NotificationDto;
import com.hyundai.dms.module.notification.service.NotificationService;
import com.hyundai.dms.module.sales.dto.CreateQuotationRequest;
import com.hyundai.dms.module.sales.dto.QuotationDecisionRequest;
import com.hyundai.dms.module.sales.dto.QuotationDto;
import com.hyundai.dms.module.sales.entity.Lead;
import com.hyundai.dms.module.sales.entity.Quotation;
import com.hyundai.dms.module.sales.enums.QuotationStatus;
import com.hyundai.dms.module.sales.mapper.QuotationMapper;
import com.hyundai.dms.module.sales.repository.QuotationRepository;
import com.hyundai.dms.module.user.entity.User;
import com.hyundai.dms.module.user.repository.UserRepository;
import com.hyundai.dms.security.CustomUserDetails;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Slf4j
@Service
@Validated
@RequiredArgsConstructor
public class QuotationService {

    private final QuotationRepository quotationRepository;
    private final LeadService leadService;
    private final UserRepository userRepository;
    private final QuotationMapper quotationMapper;
    private final NotificationService notificationService;
    private final SpecificationBuilder<Quotation> specificationBuilder = new SpecificationBuilder<>();

    private static final BigDecimal DISCOUNT_APPROVAL_THRESHOLD = new BigDecimal("2.00");

    @LogExecution
    @Transactional(readOnly = true)
    public PageResponse<QuotationDto> listQuotations(FilterRequest filterRequest) {
        Specification<Quotation> spec = specificationBuilder.build(filterRequest.filters());
        PageRequest pageRequest = PageUtils.buildPageRequest(
                filterRequest.page(), filterRequest.size(), filterRequest.sorts());
        Page<Quotation> page = quotationRepository.findAll(spec, pageRequest);
        Page<QuotationDto> dtoPage = page.map(quotationMapper::toDto);
        return PageUtils.toPageResponse(dtoPage);
    }

    @LogExecution
    @Transactional(readOnly = true)
    public QuotationDto getQuotationById(Long id) {
        Quotation quotation = findQuotationOrThrow(id);
        return quotationMapper.toDto(quotation);
    }

    @LogExecution
    @Audited(entity = "Quotation", action = ActionType.CREATE)
    @PreAuthorize("hasRole('ROLE_SALES_CRM_EXEC') or hasRole('ROLE_SUPER_ADMIN')")
    @Transactional
    public QuotationDto createQuotation(CreateQuotationRequest request) {
        if (quotationRepository.existsByLeadId(request.getLeadId())) {
            throw new BusinessRuleException("A quotation already exists for lead id=" + request.getLeadId());
        }

        Lead lead = leadService.findLeadOrThrow(request.getLeadId());

        BigDecimal listPrice = request.getListPrice();
        BigDecimal discountAmount = request.getDiscountAmount();
        BigDecimal discountPercent = discountAmount.multiply(new BigDecimal("100"))
                .divide(listPrice, 2, RoundingMode.HALF_UP);
        BigDecimal finalPrice = listPrice.subtract(discountAmount);

        // Determine status based on discount threshold
        QuotationStatus status = QuotationStatus.DRAFT;
        if (discountPercent.compareTo(DISCOUNT_APPROVAL_THRESHOLD) > 0) {
            status = QuotationStatus.PENDING_APPROVAL;
        }

        Quotation quotation = Quotation.builder()
                .lead(lead)
                .listPrice(listPrice)
                .discountAmount(discountAmount)
                .discountPercent(discountPercent)
                .finalPrice(finalPrice)
                .status(status)
                .validUntil(request.getValidUntil())
                .build();

        quotation = quotationRepository.save(quotation);
        log.info("Created quotation id={} for lead={}, status={}", quotation.getId(), lead.getId(), status);

        // If discount exceeds threshold, notify MANAGER_VIEWER for approval
        if (status == QuotationStatus.PENDING_APPROVAL) {
            notificationService.sendToRole(RoleName.MANAGER_VIEWER, NotificationDto.builder()
                    .title("Quotation Needs Approval")
                    .message("Quotation #" + quotation.getId() + " for "
                            + lead.getCustomer().getName() + " has "
                            + discountPercent + "% discount (>"
                            + DISCOUNT_APPROVAL_THRESHOLD + "% threshold). Please review.")
                    .module("SALES")
                    .priority("HIGH")
                    .deepLink("/sales/quotations/" + quotation.getId())
                    .build());
        }

        return quotationMapper.toDto(quotation);
    }

    @LogExecution
    @Audited(entity = "Quotation", action = ActionType.UPDATE)
    @PreAuthorize("hasRole('ROLE_MANAGER_VIEWER') or hasRole('ROLE_SUPER_ADMIN')")
    @Transactional
    public QuotationDto approveOrReject(Long id, QuotationDecisionRequest request) {
        Quotation quotation = findQuotationOrThrow(id);

        if (quotation.getStatus() != QuotationStatus.PENDING_APPROVAL) {
            throw new BusinessRuleException("Only PENDING_APPROVAL quotations can be decided. Current status: "
                    + quotation.getStatus());
        }

        String decision = request.getDecision().toUpperCase();
        if (!"APPROVED".equals(decision) && !"REJECTED".equals(decision)) {
            throw new BusinessRuleException("Decision must be APPROVED or REJECTED");
        }

        User currentUser = getCurrentUser();
        quotation.setStatus(QuotationStatus.valueOf(decision));
        quotation.setApprovedBy(currentUser);
        quotation.setApprovalRemarks(request.getRemarks());

        quotation = quotationRepository.save(quotation);
        log.info("Quotation {} {} by user={}", id, decision, currentUser != null ? currentUser.getUsername() : "unknown");

        // Notify the lead's assigned sales exec about the decision
        if (quotation.getLead().getAssignedTo() != null) {
            notificationService.sendToUser(quotation.getLead().getAssignedTo().getId(), NotificationDto.builder()
                    .title("Quotation " + decision)
                    .message("Quotation #" + id + " has been " + decision.toLowerCase()
                            + (request.getRemarks() != null ? ". Remarks: " + request.getRemarks() : ""))
                    .module("SALES")
                    .priority("HIGH")
                    .deepLink("/sales/quotations/" + id)
                    .build());
        }

        return quotationMapper.toDto(quotation);
    }

    private Quotation findQuotationOrThrow(Long id) {
        return quotationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Quotation", id));
    }

    private User getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof CustomUserDetails userDetails) {
            return userRepository.findById(userDetails.getId()).orElse(null);
        }
        return null;
    }
}
