package com.iqg.enplan.settings.configuration.exception;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class OtpExceptionTest {

    @Test
    @DisplayName("Test OtpException with message")
    void testOtpExceptionWithMessage() {
        // Act
        OtpException exception = new OtpException("OTP expired", "OTP_EXPIRED");

        // Assert
        assertNotNull(exception);
        assertEquals("OTP expired", exception.getMessage());
        assertEquals("OTP_EXPIRED", exception.getErrorCode());
    }

    @Test
    @DisplayName("Test OtpException with message and cause")
    void testOtpExceptionWithMessageAndCause() {
        // Arrange
        Throwable cause = new RuntimeException("Root cause");

        // Act - Using constructor: OtpException(String message, String errorCode, Throwable cause)
        OtpException exception = new OtpException("OTP validation failed", "OTP_VALIDATION_ERROR", cause);

        // Assert
        assertNotNull(exception);
        assertEquals("OTP validation failed", exception.getMessage());
        assertEquals("OTP_VALIDATION_ERROR", exception.getErrorCode());
        assertEquals(cause, exception.getCause());
    }

    @Test
    @DisplayName("Test OtpException with message only")
    void testOtpExceptionWithMessageOnly() {
        // Act
        OtpException exception = new OtpException("OTP error occurred");

        // Assert
        assertNotNull(exception);
        assertEquals("OTP error occurred", exception.getMessage());
        assertEquals("OTP_ERROR", exception.getErrorCode()); // Default error code
    }

    @Test
    @DisplayName("Test OtpException with message and cause (no error code)")
    void testOtpExceptionWithMessageAndCauseNoErrorCode() {
        // Arrange
        Throwable cause = new RuntimeException("Root cause");

        // Act - Using constructor: OtpException(String message, Throwable cause)
        OtpException exception = new OtpException("OTP validation failed", cause);

        // Assert
        assertNotNull(exception);
        assertEquals("OTP validation failed", exception.getMessage());
        assertEquals("OTP_ERROR", exception.getErrorCode()); // Default error code
        assertEquals(cause, exception.getCause());
    }

    @Test
    @DisplayName("Test getErrorCode")
    void testGetErrorCode() {
        // Arrange
        OtpException exception = new OtpException("Test message", "TEST_ERROR");

        // Act
        String errorCode = exception.getErrorCode();

        // Assert
        assertEquals("TEST_ERROR", errorCode);
    }
}

