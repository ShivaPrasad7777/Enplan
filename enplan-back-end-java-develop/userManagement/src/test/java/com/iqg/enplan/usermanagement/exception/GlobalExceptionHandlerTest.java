package com.iqg.enplan.usermanagement.exception;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.CannotGetJdbcConnectionException;
import org.springframework.dao.DataAccessException;
import org.springframework.dao.QueryTimeoutException;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Unit tests for GlobalExceptionHandler.
 * Tests all exception handling scenarios.
 */
class GlobalExceptionHandlerTest {

    private GlobalExceptionHandler exceptionHandler;

    @BeforeEach
    void setUp() {
        exceptionHandler = new GlobalExceptionHandler();
    }

    @Test
    @DisplayName("Test handleDatabaseConnectionException - Success")
    void handleDatabaseConnectionException_Success() {
        // Arrange
        java.sql.SQLException sqlEx = new java.sql.SQLException("Connection failed");
        CannotGetJdbcConnectionException ex = new CannotGetJdbcConnectionException("Connection failed", sqlEx);

        // Act
        ResponseEntity<Map<String, Object>> response = exceptionHandler.handleDatabaseConnectionException(ex);

        // Assert
        assertNotNull(response);
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE.value(), response.getBody().get("status"));
        assertEquals("Database Connection Error", response.getBody().get("error"));
        assertNotNull(response.getBody().get("timestamp"));
        assertNotNull(response.getBody().get("message"));
        assertNotNull(response.getBody().get("details"));
    }

    @Test
    @DisplayName("Test handleDataAccessException - Connection Refused")
    void handleDataAccessException_ConnectionRefused() {
        // Arrange
        DataAccessException ex = new QueryTimeoutException("Connection refused: connect", new RuntimeException());

        // Act
        ResponseEntity<Map<String, Object>> response = exceptionHandler.handleDataAccessException(ex);

        // Assert
        assertNotNull(response);
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE.value(), response.getBody().get("status"));
        assertEquals("Database Access Error", response.getBody().get("error"));
        String message = response.getBody().get("message").toString();
        assertTrue(message.contains("Connection refused") || message.contains("connection refused"), 
                   "Message should contain 'Connection refused' but was: " + message);
    }

    @Test
    @DisplayName("Test handleDataAccessException - Timeout")
    void handleDataAccessException_Timeout() {
        // Arrange
        DataAccessException ex = new QueryTimeoutException("Connection timeout occurred", new RuntimeException());

        // Act
        ResponseEntity<Map<String, Object>> response = exceptionHandler.handleDataAccessException(ex);

        // Assert
        assertNotNull(response);
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE.value(), response.getBody().get("status"));
        assertEquals("Database Access Error", response.getBody().get("error"));
        assertTrue(response.getBody().get("message").toString().contains("timed out"));
    }

    @Test
    @DisplayName("Test handleDataAccessException - Generic Error")
    void handleDataAccessException_GenericError() {
        // Arrange
        DataAccessException ex = new QueryTimeoutException("Generic database error", new RuntimeException());

        // Act
        ResponseEntity<Map<String, Object>> response = exceptionHandler.handleDataAccessException(ex);

        // Assert
        assertNotNull(response);
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE.value(), response.getBody().get("status"));
        assertEquals("Database Access Error", response.getBody().get("error"));
        assertTrue(response.getBody().get("message").toString().contains("Generic database error"));
    }

    @Test
    @DisplayName("Test handleDataAccessException - Null Message")
    void handleDataAccessException_NullMessage() {
        // Arrange
        DataAccessException ex = new QueryTimeoutException(null, new RuntimeException());

        // Act
        ResponseEntity<Map<String, Object>> response = exceptionHandler.handleDataAccessException(ex);

        // Assert
        assertNotNull(response);
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue(response.getBody().get("message").toString().contains("Unknown error"));
    }

    @Test
    @DisplayName("Test handleIllegalArgumentException - Success")
    void handleIllegalArgumentException_Success() {
        // Arrange
        IllegalArgumentException ex = new IllegalArgumentException("User not found");

        // Act
        ResponseEntity<Map<String, Object>> response = exceptionHandler.handleIllegalArgumentException(ex);

        // Assert
        assertNotNull(response);
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals(HttpStatus.NOT_FOUND.value(), response.getBody().get("status"));
        assertEquals("Not Found", response.getBody().get("error"));
        assertEquals("User not found", response.getBody().get("message"));
        assertNotNull(response.getBody().get("timestamp"));
    }

    @Test
    @DisplayName("Test handleGenericException - Success")
    void handleGenericException_Success() {
        // Arrange
        RuntimeException ex = new RuntimeException("Unexpected error occurred");

        // Act
        ResponseEntity<Map<String, Object>> response = exceptionHandler.handleGenericException(ex);

        // Assert
        assertNotNull(response);
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR.value(), response.getBody().get("status"));
        assertEquals("Internal Server Error", response.getBody().get("error"));
        assertTrue(response.getBody().get("message").toString().contains("Unexpected error occurred"));
        assertNotNull(response.getBody().get("timestamp"));
    }

    @Test
    @DisplayName("Test handleGenericException - Null Message")
    void handleGenericException_NullMessage() {
        // Arrange
        RuntimeException ex = new RuntimeException();

        // Act
        ResponseEntity<Map<String, Object>> response = exceptionHandler.handleGenericException(ex);

        // Assert
        assertNotNull(response);
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue(response.getBody().get("message").toString().contains("An unexpected error occurred"));
    }

    @Test
    @DisplayName("Test handleDataAccessException - Empty Message")
    void handleDataAccessException_EmptyMessage() {
        // Arrange
        DataAccessException ex = new QueryTimeoutException("", new RuntimeException());

        // Act
        ResponseEntity<Map<String, Object>> response = exceptionHandler.handleDataAccessException(ex);

        // Assert
        assertNotNull(response);
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue(response.getBody().get("message").toString().contains("An error occurred while accessing the database"));
    }

    @Test
    @DisplayName("Test handleDataAccessException - Other Error Message")
    void handleDataAccessException_OtherErrorMessage() {
        // Arrange
        DataAccessException ex = new QueryTimeoutException("Table does not exist", new RuntimeException());

        // Act
        ResponseEntity<Map<String, Object>> response = exceptionHandler.handleDataAccessException(ex);

        // Assert
        assertNotNull(response);
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue(response.getBody().get("message").toString().contains("Table does not exist"));
    }
}

