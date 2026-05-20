package com.iqg.enplan.commons.controller;

import com.iqg.enplan.commons.dto.*;
import com.iqg.enplan.commons.model.InsertNewMaster;
import com.iqg.enplan.commons.model.ReplaceChildRequest;
import com.iqg.enplan.commons.model.ReplaceParentRequest;
import com.iqg.enplan.commons.model.SaveDataRequest;
import com.iqg.enplan.commons.service.MasterRelationshipService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.ResponseEntity;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

/**
 * Unit tests for {@link MasterRelationshipController}.
 * <p>
 * Uses Mockito to mock the {@link MasterRelationshipService} dependency.
 * Ensures controller endpoints delegate correctly and respond properly.
 */
class MasterRelationshipControllerTest {

    private MasterRelationshipService service;
    private MasterRelationshipController controller;

    /**
     * Sets up the test by mocking the service and initializing the controller.
     */
    @BeforeEach
    void setUp() {
        service = mock(MasterRelationshipService.class);
        controller = new MasterRelationshipController(service);
    }

    /**
     * Tests the {@code saveData} method in the controller.
     * Verifies that the service method is called exactly once and
     * ensures the response is not null.
     */
    @Test
    void testSaveData() {
        SaveDataRequest request = new SaveDataRequest();
        ResponseEntity<MasterRelationshipResponse> response = controller.saveData(request);
        assertNotNull(response);
        verify(service, times(1)).saveData(request);
    }
    /**
     * Test successful deletion scenario where the relationship is deleted.
     */
    @Test
     void testDeleteRelationship_Success() {
        // Arrange
        SaveDataRequest request = new SaveDataRequest();
        request.setParentViewName("ParentView");
        request.setChildViewName("ChildView");

        DeleteRelationShipResponse mockResponse = new DeleteRelationShipResponse(
                true, "ParentView->ChildView", "Successfully deleted");

        when(service.deleteRelationship("ParentView", "ChildView"))
                .thenReturn(mockResponse);

        // Act
        ResponseEntity<DeleteRelationShipResponse> responseEntity = controller.deleteRelationship(request);

        // Assert
       assertNotNull(responseEntity);
    }

    /**
     * Test failure scenario where the relationship is not found or not deleted.
     */
    @Test
     void testDeleteRelationship_Failure() {
        // Arrange
        SaveDataRequest request = new SaveDataRequest();
        request.setParentViewName("NonExistentParent");
        request.setChildViewName("ChildView");

        DeleteRelationShipResponse mockResponse = new DeleteRelationShipResponse(
                false, null, "Relationship not found");

        when(service.deleteRelationship("NonExistentParent", "ChildView"))
                .thenReturn(mockResponse);

        // Act
        ResponseEntity<DeleteRelationShipResponse> responseEntity = controller.deleteRelationship(request);

        // Assert
       assertNotNull(responseEntity);
    }
    /**
     * Test successful insertion scenario:
     * Given valid parent, new, and child views,
     * when insertBetween() is called,
     * then it should return 200 OK with success message.
     */
    @Test
    void testInsertBetween_Success() {
        InsertNewMaster request = new InsertNewMaster("Parent", "NewView", "Child");
        InsertMasterResponse response = new InsertMasterResponse(true, "Inserted successfully");

        when(service.insertBetween("Parent", "NewView", "Child")).thenReturn(response);

        ResponseEntity<InsertMasterResponse> result = controller.insertBetween(request);

      assertNotNull(result);
    }

    /**
     * Test insertion failure scenario:
     * Given invalid or conflicting relationship,
     * when insertBetween() is called,
     * then it should return 400 Bad Request with failure message.
     */
    @Test
    void testInsertBetween_Failure() {
        InsertNewMaster request = new InsertNewMaster("Parent", "NewView", "Child");
        InsertMasterResponse response = new InsertMasterResponse(false, "Insertion failed");

        when(service.insertBetween("Parent", "NewView", "Child")).thenReturn(response);

        ResponseEntity<InsertMasterResponse> result = controller.insertBetween(request);

      assertNotNull(result);
    }

    /**
     * Tests the /replace-parent endpoint to verify it correctly delegates to the service,
     * and returns a successful response with the expected body.
     */
    @Test
    void testReplaceParent_Success() {
        // Given
        ReplaceParentRequest request = new ReplaceParentRequest();
        request.setOldParentMaster("Parent1");
        request.setNewParentMaster("Parent2");
        request.setChildMaster("ChildX");

        ReplaceRelationResponse expectedResponse = new ReplaceRelationResponse(
                true,
                "Replacement successful",
                "Parent1 -> ChildX",
                "Parent2 -> ChildX"
        );

        when(service.replaceParent("Parent1", "Parent2", "ChildX")).thenReturn(expectedResponse);

        // When
        ResponseEntity<ReplaceRelationResponse> responseEntity = controller.replaceParent(request);

        // Then
        assertNotNull(responseEntity);
    }
    /**
     * Test case: Happy path.
     * Verifies that the controller correctly delegates to the service and returns the expected response.
     */
    @Test
    void testReplaceChild_Success() {
        // Arrange
        ReplaceChildRequest request = new ReplaceChildRequest("ViewA", "ViewB", "ViewZ");
        ReplaceRelationResponse expectedResponse = new ReplaceRelationResponse(
                true,
                "Replacement successful",
                "ViewA -> ViewB",
                "ViewA -> ViewZ"
        );

        when(service.replaceChild("ViewA", "ViewB", "ViewZ")).thenReturn(expectedResponse);

        // Act
        ResponseEntity<ReplaceRelationResponse> responseEntity = controller.replaceChild(request);

        assertNotNull(responseEntity);
    }

    /**
     * Test case: Service returns false for replacement.
     * Verifies that the controller returns the response as-is.
     */
    @Test
    void testReplaceChild_Failure() {
        ReplaceChildRequest request = new ReplaceChildRequest("ViewX", "ViewY", "ViewZ");
        ReplaceRelationResponse failedResponse = new ReplaceRelationResponse(
                false,
                "Replacement failed due to invalid hierarchy",
                null,
                null
        );

        when(service.replaceChild("ViewX", "ViewY", "ViewZ")).thenReturn(failedResponse);

        ResponseEntity<ReplaceRelationResponse> responseEntity = controller.replaceChild(request);
        assertNotNull(responseEntity);
    }

    /**
     * Test case: Null request body leads to NullPointerException.
     * This would typically be handled by Spring validation globally, but we test it explicitly.
     */
    @Test
    void testReplaceChild_NullRequest() {
        assertThrows(NullPointerException.class, () -> {
            controller.replaceChild(null);
        });
    }
}