package com.hyundai.dms.module.sales.mapper;

import com.hyundai.dms.module.sales.dto.QuotationDto;
import com.hyundai.dms.module.sales.entity.Quotation;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface QuotationMapper {

    @Mapping(target = "leadId", source = "lead.id")
    @Mapping(target = "customerName", source = "lead.customer.name")
    @Mapping(target = "modelInterested", source = "lead.modelInterested")
    @Mapping(target = "status", expression = "java(quotation.getStatus().name())")
    @Mapping(target = "approvedById", source = "approvedBy.id")
    @Mapping(target = "approvedByUsername", source = "approvedBy.username")
    QuotationDto toDto(Quotation quotation);
}
