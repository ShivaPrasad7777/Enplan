package com.iqg.enplan.commons.controller;

import com.iqg.enplan.commons.dto.CreatePackageResponse;
import com.iqg.enplan.commons.dto.ErrorResponse;
import com.iqg.enplan.commons.dto.PackageDetailsResponse;
import com.iqg.enplan.commons.exception.InvalidOperationException;
import com.iqg.enplan.commons.exception.InvalidParameterException;
import com.iqg.enplan.commons.exception.ResourceNotFoundException;
import com.iqg.enplan.commons.model.CreatePackageRequest;
import com.iqg.enplan.commons.service.PackageService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

/**
 * REST Controller for package management operations.
 * <p>
 * This controller provides endpoints for creating and managing data packages
 * by combining data from multiple master views into a single table. It serves
 * as the API layer that interacts with the underlying PackageService to perform
 * operations such as creating packages, joining views, and generating metadata tables.
 * </p>
 * <p>
 * The controller handles HTTP requests related to packages and provides appropriate
 * responses based on the operation results. It implements standard REST patterns and
 * includes comprehensive error handling to provide clear feedback to clients.
 * </p>
 *
 * @see com.iqg.enplan.commons.service.PackageService
 * @see com.iqg.enplan.commons.model.CreatePackageRequest
 * @see com.iqg.enplan.commons.dto.CreatePackageResponse
 */
@RestController
@RequestMapping("/api/package")
@Tag(name = "Package Management", description = "APIs for creating and managing data packages")
public class PackageController {
    private final PackageService packageService;

    /**
     * Constructs a new PackageController with the necessary service dependency.
     *
     * @param packageService The service responsible for package creation and management operations
     */
    public PackageController(PackageService packageService) {
        this.packageService = packageService;
    }

        @Operation(
                summary = "Get all created packages",
                description = "Retrieves all created packages with details, excluding those where deleted=true."
        )
        @ApiResponses(value = {
                @ApiResponse(
                        responseCode = "200",
                        description = "List of all packages (excluding deleted)",
                        content = @Content(mediaType = "application/json",
                                schema = @Schema(implementation = PackageDetailsResponse.class))
                ),
                @ApiResponse(
                        responseCode = "500",
                        description = "Internal server error",
                        content = @Content(mediaType = "application/json",
                                schema = @Schema(implementation = ErrorResponse.class))
                )
        })
        @GetMapping("/all")
                public ResponseEntity<java.util.List<PackageDetailsResponse>> getAllPackages() {
                        try {
                                return ResponseEntity.ok(packageService.getAllPackages());
                                } catch (Exception e) {
                                        return ResponseEntity.status(500)
                                                .header("Content-Type", "application/json")
                                                .body(java.util.Collections.emptyList());
                                }
                }

    @Operation(
            summary = "Create a new data package",
            description = "Creates a new package by cross-joining specified master views and generating a final table. " +
                    "The package is created by merging data from multiple master views into a single comprehensive table."
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "Package created successfully",
                    content = @Content(mediaType = "application/json",
                            schema = @Schema(implementation = CreatePackageResponse.class))
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "Invalid input parameters",
                    content = @Content(mediaType = "application/json",
                            schema = @Schema(implementation = ErrorResponse.class))
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Master view not found",
                    content = @Content(mediaType = "application/json",
                            schema = @Schema(implementation = ErrorResponse.class))
            ),
            @ApiResponse(
                    responseCode = "409",
                    description = "Package name already exists",
                    content = @Content(mediaType = "application/json",
                            schema = @Schema(implementation = ErrorResponse.class))
            ),
            @ApiResponse(
                    responseCode = "500",
                    description = "Internal server error during package creation",
                    content = @Content(mediaType = "application/json",
                            schema = @Schema(implementation = ErrorResponse.class))
            )
    })
    @PostMapping
    public ResponseEntity<CreatePackageResponse> createPackage(
            @Parameter(description = "Package creation request with master views and custom fields",
                    required = true)
            @Valid @RequestBody CreatePackageRequest request) {
                        CreatePackageResponse response = packageService.createPackage(request);
                        return ResponseEntity.ok(response);
    }

    @Operation(
            summary = "Soft delete a package",
            description = "Marks a package as deleted (soft delete) by packageId. The package is not removed from the database, but will be excluded from all active queries."
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "Package soft deleted successfully",
                    content = @Content(mediaType = "application/json")
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "Invalid packageId or already deleted",
                    content = @Content(mediaType = "application/json",
                            schema = @Schema(implementation = ErrorResponse.class))
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Package not found",
                    content = @Content(mediaType = "application/json",
                            schema = @Schema(implementation = ErrorResponse.class))
            ),
            @ApiResponse(
                    responseCode = "500",
                    description = "Internal server error",
                    content = @Content(mediaType = "application/json",
                            schema = @Schema(implementation = ErrorResponse.class))
            )
    })
    @DeleteMapping("/{packageId}")
    public ResponseEntity<Object>  softDeletePackage(
            @Parameter(description = "ID of the package to soft delete", required = true)
            @PathVariable("packageId") String packageId) {
                try {
                        packageService.softDeletePackage(packageId);
                        return ResponseEntity.ok().body(java.util.Collections.singletonMap("message", "Package soft deleted successfully"));
                } catch (InvalidParameterException | InvalidOperationException e) {
                        return ResponseEntity.badRequest().body(new ErrorResponse(400, e.getMessage()));
                } catch (ResourceNotFoundException e) {
                        return ResponseEntity.status(404).body(new ErrorResponse(404, e.getMessage()));
                } catch (Exception e) {
                        return ResponseEntity.status(500).body(new ErrorResponse(500, "Internal server error: " + e.getMessage()));
                }
    }
}
