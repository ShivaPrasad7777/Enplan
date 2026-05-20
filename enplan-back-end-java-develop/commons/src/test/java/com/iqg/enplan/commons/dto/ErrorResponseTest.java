package com.iqg.enplan.commons.dto;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Unit tests for the ErrorResponse class.
 */
class ErrorResponseTest {

    @Test
    void testDefaultConstructor() {
        ErrorResponse errorResponse = new ErrorResponse();
        assertEquals(0, errorResponse.getStatus());
        assertNull(errorResponse.getMessage());
        assertNull(errorResponse.getErrorCode());
    }

    @Test
    void testConstructorWithStatusAndMessage() {
        ErrorResponse errorResponse = new ErrorResponse(400, "Invalid input data");
        assertEquals(400, errorResponse.getStatus());
        assertEquals("Invalid input data", errorResponse.getMessage());
        assertNull(errorResponse.getErrorCode());
    }

    @Test
    @DisplayName("Test constructor with all fields")
    void testConstructorWithAllFields() {
        ErrorResponse errorResponse = new ErrorResponse(500, "Server error", "SERVER_ERROR");
        assertEquals(500, errorResponse.getStatus());
        assertEquals("Server error", errorResponse.getMessage());
        assertEquals("SERVER_ERROR", errorResponse.getErrorCode());
    }

    @Test
    void testSettersAndGetters() {
        ErrorResponse errorResponse = new ErrorResponse();

        errorResponse.setStatus(404);
        assertEquals(404, errorResponse.getStatus());

        errorResponse.setMessage("Not Found");
        assertEquals("Not Found", errorResponse.getMessage());

        errorResponse.setErrorCode("NOT_FOUND_ERROR");
        assertEquals("NOT_FOUND_ERROR", errorResponse.getErrorCode());
    }

    @Test
    void testNullValues() {
        ErrorResponse errorResponse = new ErrorResponse(200, null, null);
        assertEquals(200, errorResponse.getStatus());
        assertNull(errorResponse.getMessage());
        assertNull(errorResponse.getErrorCode());
    }

    @Test
    @DisplayName("Test setMessage method")
    void testSetMessage() {
        ErrorResponse errorResponse = new ErrorResponse();
        errorResponse.setMessage("New message");
        assertEquals("New message", errorResponse.getMessage());
    }

    @Test
    @DisplayName("Test setErrorCode method")
    void testSetErrorCode() {
        ErrorResponse errorResponse = new ErrorResponse();
        errorResponse.setErrorCode("NEW_ERROR_CODE");
        assertEquals("NEW_ERROR_CODE", errorResponse.getErrorCode());
    }

    @Test
    @DisplayName("Test getErrorCode method")
    void testGetErrorCode() {
        ErrorResponse errorResponse = new ErrorResponse(400, "Error message", "ERROR_CODE");
        assertEquals("ERROR_CODE", errorResponse.getErrorCode());
    }
}