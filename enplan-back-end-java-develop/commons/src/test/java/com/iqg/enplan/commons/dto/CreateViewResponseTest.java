package com.iqg.enplan.commons.dto;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class CreateViewResponseTest {

    @Test
    void testNoArgsConstructorAndSetters() {
        CreateViewResponse response = new CreateViewResponse();
        response.setStatus("OK");
        response.setMessage("View created successfully");
        assertEquals("OK", response.getStatus());
        assertEquals("View created successfully", response.getMessage());
    }

    /**
     * Tests that the no-argument constructor initializes
     * all fields to null.
     */
    @Test
    void testNoArgConstructor_ShouldInitializeFieldsToNull() {
        CreateViewResponse response = new CreateViewResponse();

        assertNull(response.getStatus(), "Status should be null by default");
        assertNull(response.getMessage(), "Message should be null by default");
        assertNull(response.getViewName(), "View name should be null by default");
    }

    /**
     * Tests that the all-arguments constructor correctly
     * sets all fields.
     */
    @Test
    void testAllArgsConstructor_ShouldSetAllFieldsCorrectly() {
        CreateViewResponse response = new CreateViewResponse("Ok", "View created successfully", "view_1");

        assertEquals("Ok", response.getStatus());
        assertEquals("View created successfully", response.getMessage());
        assertEquals("view_1", response.getViewName());
    }

    /**
     * Tests setting and getting the status field.
     */
    @Test
    void testSetAndGetStatus_ShouldReturnSetValue() {
        CreateViewResponse response = new CreateViewResponse();
        response.setStatus("Error");

        assertEquals("Error", response.getStatus());
    }

    /**
     * Tests setting and getting the message field.
     */
    @Test
    void testSetAndGetMessage_ShouldReturnSetValue() {
        CreateViewResponse response = new CreateViewResponse();
        response.setMessage("View creation failed");

        assertEquals("View creation failed", response.getMessage());
    }

    /**
     * Tests setting and getting the view name field.
     */
    @Test
    void testSetAndGetViewName_ShouldReturnSetValue() {
        CreateViewResponse response = new CreateViewResponse();
        response.setViewName("view_2");

        assertEquals("view_2", response.getViewName());
    }
}