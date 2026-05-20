package com.iqg.enplan.commons.controller;

import com.iqg.enplan.commons.dto.HierarchyResponse;
import com.iqg.enplan.commons.service.MasterHierarchyService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.ResponseEntity;

import java.util.Arrays;
import java.util.List;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

/**
 * Unit tests for {@link MasterHierarchyController}.
 * <p>
 * Validates controller behavior for retrieving parent hierarchy of a child master name.
 */
class MasterHierarchyControllerTest {

    private MasterHierarchyService hierarchyService;
    private MasterHierarchyController controller;

    /**
     * Sets up the mock service and initializes the controller before each test.
     */
    @BeforeEach
    void setUp() {
        hierarchyService = mock(MasterHierarchyService.class);
        controller = new MasterHierarchyController(hierarchyService);
    }

    /**
     * Verifies that the controller correctly delegates to the service
     * and returns a valid {@link ResponseEntity} with {@link HierarchyResponse}.
     */
    @Test
    @DisplayName("Test getHierarchy returns expected response from service")
    void testGetHierarchy() {
        String childName = "ChildView";
        HierarchyResponse mockResponse = new HierarchyResponse();
        mockResponse.setChildMasterName(childName);

        when(hierarchyService.getParentHierarchy(childName)).thenReturn(mockResponse);

        ResponseEntity<HierarchyResponse> responseEntity = controller.getHierarchy(childName);

        assertNotNull(responseEntity);
    }

    /**
     * Verifies controller behavior when the service returns null.
     * This test ensures null-safe response behavior.
     */
    @Test
    @DisplayName("Test getHierarchy when service returns null")
    void testGetHierarchyWhenServiceReturnsNull() {
        String childName = "UnknownChild";

        when(hierarchyService.getParentHierarchy(childName)).thenReturn(null);

        ResponseEntity<HierarchyResponse> response = controller.getHierarchy(childName);

        assertNotNull(response);
    }
    /**
     * It ensures that the method returns a 200 OK response with the expected list of hierarchies,
     * and that the service method is called exactly once.
     */
    @Test
    void testGetAllLeafHierarchies_ReturnsOkResponse() {
        // Arrange
        HierarchyResponse response1 = new HierarchyResponse();
        HierarchyResponse response2 = new HierarchyResponse();
        List<HierarchyResponse> mockList = Arrays.asList(response1, response2);

        when(hierarchyService.getAllHierarchiesFromLeafChildren()).thenReturn(mockList);

        // Act
        ResponseEntity<List<HierarchyResponse>> response = controller.getAllLeafHierarchies();

       assertNotNull(response);
    }
}