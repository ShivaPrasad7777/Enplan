package com.iqg.enplan.commons.dto;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Unit tests for the {@link DeleteRelationShipResponse} class.
 */
 class DeleteRelationShipResponseTest {

    /**
     * Test the no-argument constructor and default field values.
     */
    @Test
     void testDefaultConstructor() {
        DeleteRelationShipResponse response = new DeleteRelationShipResponse();

        assertFalse(response.isDeleted(), "Default 'deleted' should be false");
        assertNull(response.getDeletedLink(), "Default 'deletedLink' should be null");
        assertNull(response.getMessage(), "Default 'message' should be null");
    }

    /**
     * Test the parameterized constructor to ensure proper initialization.
     */
    @Test
     void testParameterizedConstructor() {
        DeleteRelationShipResponse response = new DeleteRelationShipResponse(true, "parent->child", "Successfully deleted");

        assertTrue(response.isDeleted(), "'deleted' should be true");
        assertEquals("parent->child", response.getDeletedLink(), "Deleted link should match input");
        assertEquals("Successfully deleted", response.getMessage(), "Message should match input");
    }

    /**
     * Test the setter and getter for the 'deleted' field.
     */
    @Test
     void testSetAndGetDeleted() {
        DeleteRelationShipResponse response = new DeleteRelationShipResponse();
        response.setDeleted(true);

        assertTrue(response.isDeleted(), "'deleted' should be set to true");
    }

    /**
     * Test the setter and getter for the 'deletedLink' field.
     */
    @Test
     void testSetAndGetDeletedLink() {
        DeleteRelationShipResponse response = new DeleteRelationShipResponse();
        response.setDeletedLink("link-123");

        assertEquals("link-123", response.getDeletedLink(), "'deletedLink' should match the set value");
    }

    /**
     * Test the setter and getter for the 'message' field.
     */
    @Test
     void testSetAndGetMessage() {
        DeleteRelationShipResponse response = new DeleteRelationShipResponse();
        response.setMessage("Deletion completed");

        assertEquals("Deletion completed", response.getMessage(), "'message' should match the set value");
    }
}
