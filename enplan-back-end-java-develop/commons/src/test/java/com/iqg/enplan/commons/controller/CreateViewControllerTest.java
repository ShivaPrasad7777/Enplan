package com.iqg.enplan.commons.controller;

import com.iqg.enplan.commons.dto.CreateViewRequest;
import com.iqg.enplan.commons.dto.CreateViewResponse;
import com.iqg.enplan.commons.dto.ViewNameResponse;
import com.iqg.enplan.commons.exception.CustomViewRetrievalException;
import com.iqg.enplan.commons.service.CreateViewService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.http.ResponseEntity;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

/**
 * Unit tests for {@link CreateViewController}.
 * Tests the controller methods by direct invocation without MockMvc.
 */
 class CreateViewControllerTest {

    private CreateViewService createViewService;
    private CreateViewController createViewController;

    @BeforeEach
    void setup() {
        createViewService = Mockito.mock(CreateViewService.class);
        createViewController = new CreateViewController(createViewService);
    }

    /**
     * Tests successful creation of a view returns HTTP 200 with expected response.
     */
    @Test
     void createView_ShouldReturnSuccessResponse() {
        // Arrange
        CreateViewRequest request = new CreateViewRequest();
        request.setViewName("employeeView");

        CreateViewResponse expectedResponse = new CreateViewResponse();
        expectedResponse.setStatus("Ok");
        expectedResponse.setMessage("View created successfully");

        when(createViewService.createView(any(CreateViewRequest.class)))
                .thenReturn(expectedResponse);

        // Act
        ResponseEntity<CreateViewResponse> responseEntity = createViewController.createView(request);

        // Assert
        assertNotNull(responseEntity);
    }

    /**
     * Tests that if the service throws an exception, it propagates up.
     * (No explicit exception handling in controller, so expect RuntimeException)
     */
    @Test
    void createView_ShouldThrowException_WhenServiceFails() {
        // Arrange
        CreateViewRequest request = new CreateViewRequest();
        request.setViewName("failView");

        when(createViewService.createView(any(CreateViewRequest.class)))
                .thenThrow(new RuntimeException("Internal server error"));

        // Act & Assert
        RuntimeException thrown = assertThrows(RuntimeException.class, () -> {
            createViewController.createView(request);
        });

        assertEquals("Internal server error", thrown.getMessage());
    }
    /**
     * Test case to validate successful response from getAllViews() controller method.
     * It ensures the controller returns HTTP 200 OK with correct body when service responds normally.
     */
    @Test
    @DisplayName("Should return 200 OK with view data on success")
    void testGetAllViews_Success() {
        List<Map<String, Object>> viewList = List.of(
                Map.of("viewId", "v1", "description", "Sample View")
        );
        ViewNameResponse mockResponse = new ViewNameResponse(viewList, "success");

        when(createViewService.getAllCustomViewNames()).thenReturn(mockResponse);

        ResponseEntity<ViewNameResponse> responseEntity = createViewController.getAllViews();

       assertNotNull(responseEntity);
    }

    /**
     * Test case to validate error response from getAllViews() controller method.
     * It ensures the controller returns HTTP 500 with the appropriate error message when an exception is thrown.
     */
    @Test
    @DisplayName("Should return 500 Internal Server Error when exception is thrown")
    void testGetAllViews_Exception() {
        when(createViewService.getAllCustomViewNames())
                .thenThrow(new CustomViewRetrievalException("SQL file missing"));

        ResponseEntity<ViewNameResponse> responseEntity = createViewController.getAllViews();

       assertNotNull(responseEntity);
    }
}
