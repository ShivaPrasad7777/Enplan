package com.iqg.enplan.settings.configuration.exception;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

@DisplayName("SsoAuthenticationException Tests")
class SsoAuthenticationExceptionTest {

    @Test
    @DisplayName("Test constructor with message only")
    void testConstructor_MessageOnly() {
        // Act
        SsoAuthenticationException exception = new SsoAuthenticationException("Test error message");

        // Assert
        assertEquals("Test error message", exception.getMessage());
        assertEquals("SSO_AUTH_ERROR", exception.getErrorCode());
        assertNull(exception.getProvider());
        assertNull(exception.getCause());
    }

    @Test
    @DisplayName("Test constructor with message and cause")
    void testConstructor_MessageAndCause() {
        // Arrange
        Throwable cause = new RuntimeException("Root cause");

        // Act
        SsoAuthenticationException exception = new SsoAuthenticationException("Test error message", cause);

        // Assert
        assertEquals("Test error message", exception.getMessage());
        assertEquals("SSO_AUTH_ERROR", exception.getErrorCode());
        assertNull(exception.getProvider());
        assertEquals(cause, exception.getCause());
    }

    @Test
    @DisplayName("Test constructor with message, error code, and provider")
    void testConstructor_MessageErrorCodeAndProvider() {
        // Act
        SsoAuthenticationException exception = new SsoAuthenticationException(
            "Test error message", "CUSTOM_ERROR_CODE", "microsoft");

        // Assert
        assertEquals("Test error message", exception.getMessage());
        assertEquals("CUSTOM_ERROR_CODE", exception.getErrorCode());
        assertEquals("microsoft", exception.getProvider());
        assertNull(exception.getCause());
    }

    @Test
    @DisplayName("Test constructor with message, cause, error code, and provider")
    void testConstructor_AllParameters() {
        // Arrange
        Throwable cause = new RuntimeException("Root cause");

        // Act
        SsoAuthenticationException exception = new SsoAuthenticationException(
            "Test error message", cause, "CUSTOM_ERROR_CODE", "google");

        // Assert
        assertEquals("Test error message", exception.getMessage());
        assertEquals("CUSTOM_ERROR_CODE", exception.getErrorCode());
        assertEquals("google", exception.getProvider());
        assertEquals(cause, exception.getCause());
    }

    @Test
    @DisplayName("Test getErrorCode returns default when not specified")
    void testGetErrorCode_DefaultValue() {
        // Act
        SsoAuthenticationException exception = new SsoAuthenticationException("Test");

        // Assert
        assertEquals("SSO_AUTH_ERROR", exception.getErrorCode());
    }

    @Test
    @DisplayName("Test getProvider returns null when not specified")
    void testGetProvider_NullWhenNotSpecified() {
        // Act
        SsoAuthenticationException exception = new SsoAuthenticationException("Test");

        // Assert
        assertNull(exception.getProvider());
    }

    @Test
    @DisplayName("Test getProvider returns value when specified")
    void testGetProvider_ReturnsValue() {
        // Act
        SsoAuthenticationException exception = new SsoAuthenticationException(
            "Test", "ERROR_CODE", "microsoft");

        // Assert
        assertEquals("microsoft", exception.getProvider());
    }
}
