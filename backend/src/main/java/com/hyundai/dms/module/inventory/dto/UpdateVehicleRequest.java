package com.hyundai.dms.module.inventory.dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateVehicleRequest {

    @NotBlank(message = "Brand is required")
    @Size(max = 50)
    private String brand;

    @NotBlank(message = "Model is required")
    @Size(max = 100)
    private String model;

    @NotBlank(message = "Variant is required")
    @Size(max = 100)
    private String variant;

    @Size(max = 50)
    private String colour;

    @NotNull(message = "Fuel type is required")
    private String fuelType;

    @NotNull(message = "Transmission is required")
    private String transmission;

    @NotNull(message = "Year of manufacture is required")
    @Min(value = 2000)
    @Max(value = 2100)
    private Integer yearOfManufacture;

    @NotNull(message = "MSRP is required")
    @Positive
    private BigDecimal msrp;

    @NotNull(message = "Branch ID is required")
    private Long branchId;
}
