package com.hyundai.dms.module.sales.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateBookingRequest {

    @NotNull(message = "Lead ID is required")
    private Long leadId;

    @NotNull(message = "Vehicle ID is required")
    private Long vehicleId;

    @NotNull(message = "Token amount is required")
    @DecimalMin(value = "0.01", message = "Token amount must be positive")
    private BigDecimal tokenAmount;

    @NotNull(message = "Booking date is required")
    private LocalDate bookingDate;

    private LocalDate expectedDelivery;
}
