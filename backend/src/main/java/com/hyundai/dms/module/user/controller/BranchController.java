package com.hyundai.dms.module.user.controller;

import com.hyundai.dms.common.ApiResponse;
import com.hyundai.dms.module.user.dto.BranchDto;
import com.hyundai.dms.module.user.entity.Branch;
import com.hyundai.dms.module.user.repository.BranchRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin/branches")
@RequiredArgsConstructor
@Tag(name = "Branch Management", description = "Branch lookup endpoints")
public class BranchController {

    private final BranchRepository branchRepository;

    @GetMapping
    @Operation(summary = "List all branches", description = "Returns all branches for dropdowns and filters")
    public ResponseEntity<ApiResponse<List<BranchDto>>> getAllBranches() {
        List<BranchDto> branches = branchRepository.findAll().stream()
                .map(this::toDto)
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success(branches));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get branch by ID")
    public ResponseEntity<ApiResponse<BranchDto>> getBranchById(@PathVariable Long id) {
        Branch branch = branchRepository.findById(id)
                .orElseThrow(() -> new com.hyundai.dms.exception.ResourceNotFoundException("Branch", id));
        return ResponseEntity.ok(ApiResponse.success(toDto(branch)));
    }

    private BranchDto toDto(Branch branch) {
        return BranchDto.builder()
                .id(branch.getId())
                .name(branch.getName())
                .code(branch.getCode())
                .region(branch.getRegion())
                .gstin(branch.getGstin())
                .isActive(Boolean.TRUE.equals(branch.getIsActive()))
                .build();
    }
}
