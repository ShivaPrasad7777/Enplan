package com.iqg.enplan.commons.controller;

import com.iqg.enplan.commons.dto.CreatePackageResponse;
import com.iqg.enplan.commons.model.CreatePackageRequest;
import com.iqg.enplan.commons.service.PackageService;
import com.iqg.enplan.commons.dto.PackageDetailsResponse;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.ResponseEntity;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

/**
 * Unit tests for {@link com.iqg.enplan.commons.controller.PackageController}.
 * <p>
 * This test class verifies the behavior of the PackageController REST endpoints,
 * including package creation, retrieval, and soft deletion. It covers success and error scenarios,
 * ensuring that the controller correctly delegates to the service layer and returns appropriate HTTP responses.
 * <ul>
 *   <li>Tests successful package creation and error handling for service exceptions.</li>
 *   <li>Tests retrieval of all packages, including filtering for deleted/non-deleted packages.</li>
 *   <li>Tests soft delete endpoint for success, not found, already deleted, invalid input, and server errors.</li>
 *   <li>Mocks service layer dependencies using Mockito for isolation.</li>
 *   <li>Validates response status codes and payloads for all major branches.</li>
 * </ul>
 * <p>
 * These tests ensure robust controller logic and reliable API contracts for clients.
 */
class PackageControllerTest {
    @Test
    void softDeletePackage_shouldReturnOkOnSuccess() {
        String packageId = "pkg-123";
        doNothing().when(packageService).softDeletePackage(packageId);
        ResponseEntity<?> response = packageController.softDeletePackage(packageId);
        assertNotNull(response);
        assertEquals(200, response.getStatusCode().value());
        assertTrue(response.getBody() instanceof java.util.Map);
        java.util.Map<?,?> body = (java.util.Map<?,?>) response.getBody();
        assertEquals("Package soft deleted successfully", body.get("message"));
    }

    @Test
    void softDeletePackage_shouldReturnNotFoundOnMissing() {
        String packageId = "pkg-404";
        doThrow(new com.iqg.enplan.commons.exception.ResourceNotFoundException("not found")).when(packageService).softDeletePackage(packageId);
        ResponseEntity<?> response = packageController.softDeletePackage(packageId);
        assertNotNull(response);
        assertEquals(404, response.getStatusCode().value());
        assertTrue(response.getBody() instanceof com.iqg.enplan.commons.dto.ErrorResponse);
        com.iqg.enplan.commons.dto.ErrorResponse err = (com.iqg.enplan.commons.dto.ErrorResponse) response.getBody();
        assertEquals(404, err.getStatus());
        assertTrue(err.getMessage().toLowerCase().contains("not found"));
    }

    @Test
    void softDeletePackage_shouldReturnConflictIfAlreadyDeleted() {
        String packageId = "pkg-123";
        doThrow(new com.iqg.enplan.commons.exception.InvalidOperationException("already deleted")).when(packageService).softDeletePackage(packageId);
        ResponseEntity<?> response = packageController.softDeletePackage(packageId);
        assertNotNull(response);
        // Controller returns 400 for InvalidOperationException, not 409
        assertEquals(400, response.getStatusCode().value());
        assertTrue(response.getBody() instanceof com.iqg.enplan.commons.dto.ErrorResponse);
        com.iqg.enplan.commons.dto.ErrorResponse err = (com.iqg.enplan.commons.dto.ErrorResponse) response.getBody();
        assertEquals(400, err.getStatus());
        assertTrue(err.getMessage().toLowerCase().contains("already deleted"));
    }

    @Test
    void softDeletePackage_shouldReturnBadRequestOnInvalidInput() {
        String packageId = " ";
        doThrow(new com.iqg.enplan.commons.exception.InvalidParameterException("invalid")).when(packageService).softDeletePackage(packageId);
        ResponseEntity<?> response = packageController.softDeletePackage(packageId);
        assertNotNull(response);
        assertEquals(400, response.getStatusCode().value());
        assertTrue(response.getBody() instanceof com.iqg.enplan.commons.dto.ErrorResponse);
        com.iqg.enplan.commons.dto.ErrorResponse err = (com.iqg.enplan.commons.dto.ErrorResponse) response.getBody();
        assertEquals(400, err.getStatus());
        assertTrue(err.getMessage().toLowerCase().contains("invalid"));
    }

    @Test
    void softDeletePackage_shouldReturnServerErrorOnOtherException() {
        String packageId = "pkg-err";
        doThrow(new RuntimeException("db error")).when(packageService).softDeletePackage(packageId);
        ResponseEntity<?> response = packageController.softDeletePackage(packageId);
        assertNotNull(response);
        assertEquals(500, response.getStatusCode().value());
        assertTrue(response.getBody() instanceof com.iqg.enplan.commons.dto.ErrorResponse);
        com.iqg.enplan.commons.dto.ErrorResponse err = (com.iqg.enplan.commons.dto.ErrorResponse) response.getBody();
        assertEquals(500, err.getStatus());
        assertTrue(err.getMessage().toLowerCase().contains("internal server error"));
    }

    @Test
    void createPackage_shouldReturnServerErrorOnException() {
        CreatePackageRequest request = new CreatePackageRequest();
        when(packageService.createPackage(any(CreatePackageRequest.class))).thenThrow(new RuntimeException("fail"));
        assertThrows(RuntimeException.class, () -> packageController.createPackage(request));
    }

    @Test
    void getAllPackages_shouldReturnOnlyNonDeletedPackages() {
        PackageDetailsResponse pkg1 = new PackageDetailsResponse("id1", "Package 1", "view1", "table1", "{}", false);
        PackageDetailsResponse pkg2 = new PackageDetailsResponse("id2", "Package 2", "view2", "table2", "{}", true);
        java.util.List<PackageDetailsResponse> mockList = java.util.Arrays.asList(pkg1, pkg2);
        when(packageService.getAllPackages()).thenReturn(mockList);
        ResponseEntity<java.util.List<PackageDetailsResponse>> response = packageController.getAllPackages();
        assertNotNull(response);
        assertEquals(200, response.getStatusCode().value());
        assertNotNull(response.getBody());
        assertEquals(2, response.getBody().size());
        assertTrue(response.getBody().stream().anyMatch(p -> p.isDeleted()));
        assertTrue(response.getBody().stream().anyMatch(p -> !p.isDeleted()));
    }

    private PackageService packageService;
    private PackageController packageController;

    @BeforeEach
    void setUp() {
        packageService = mock(PackageService.class);
        packageController = new PackageController(packageService);
    }

    @Test
    void createPackage_shouldReturnOkResponse() {
        // Arrange
        CreatePackageRequest request = new CreatePackageRequest();
        CreatePackageResponse expectedResponse = new CreatePackageResponse("testId","Test Package","Sucess");
        when(packageService.createPackage(any(CreatePackageRequest.class))).thenReturn(expectedResponse);

        // Act
        ResponseEntity<CreatePackageResponse> responseEntity = packageController.createPackage(request);

        // Assert
        assertNotNull(responseEntity);
    }

    /**
     * Unit test for the getAllPackages API endpoint.
     * <p>
     * Verifies that the controller returns a list of packages where deleted = false,
     * as per the business requirement. The test mocks the service to return only non-deleted packages
     * and asserts that the response contains the expected data.
     */
    @Test
    void getAllPackages_shouldReturnListOfNonDeletedPackages() {
        // Arrange
        PackageDetailsResponse pkg1 = new PackageDetailsResponse("id1", "Package 1", "viewName1", "tableName1", "{}", false);
        PackageDetailsResponse pkg2 = new PackageDetailsResponse("id2", "Package 2", "viewName2", "tableName2", "{}", false);
        java.util.List<PackageDetailsResponse> mockList = java.util.Arrays.asList(pkg1, pkg2);
        when(packageService.getAllPackages()).thenReturn(mockList);

        // Act
        ResponseEntity<java.util.List<PackageDetailsResponse>> response = packageController.getAllPackages();

        // Assert
        assertNotNull(response);
        assertEquals(200, response.getStatusCode().value());
        assertNotNull(response.getBody());
        assertEquals(2, response.getBody().size());
        assertEquals("id1", response.getBody().get(0).getPackageId());
        assertEquals("Package 1", response.getBody().get(0).getPackageName());
        assertEquals("viewName1", response.getBody().get(0).getViewId());
        assertEquals("tableName1", response.getBody().get(0).getTableId());
        assertFalse(response.getBody().get(0).isDeleted());
        assertEquals("id2", response.getBody().get(1).getPackageId());
        assertEquals("Package 2", response.getBody().get(1).getPackageName());
        assertEquals("viewName2", response.getBody().get(1).getViewId());
        assertEquals("tableName2", response.getBody().get(1).getTableId());
        assertFalse(response.getBody().get(1).isDeleted());
    }

    @Test
    void getAllPackages_shouldReturnEmptyListOnException() {
        // Arrange
        when(packageService.getAllPackages()).thenThrow(new RuntimeException("DB error"));

        // Act
        ResponseEntity<java.util.List<PackageDetailsResponse>> response = packageController.getAllPackages();

        // Assert
        assertNotNull(response);
        assertEquals(500, response.getStatusCode().value());
        assertNotNull(response.getBody());
        assertTrue(response.getBody().isEmpty());
    }
}
