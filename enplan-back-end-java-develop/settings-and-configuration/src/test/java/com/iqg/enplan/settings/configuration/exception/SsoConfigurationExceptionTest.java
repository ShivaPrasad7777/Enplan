package com.iqg.enplan.settings.configuration.exception;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

@DisplayName("SsoConfigurationException Tests")
class SsoConfigurationExceptionTest {

    @Test
    @DisplayName("Test constructor with message only")
    void testConstructor_MessageOnly() {
        // Act
        SsoConfigurationException exception = new SsoConfigurationException("Test error message");

        // Assert
        assertEquals("Test error message", exception.getMessage());
        assertNull(exception.getConfigField());
        assertNull(exception.getConfigId());
        assertNull(exception.getCause());
    }

    @Test
    @DisplayName("Test constructor with message and cause")
    void testConstructor_MessageAndCause() {
        // Arrange
        Throwable cause = new RuntimeException("Root cause");

        // Act
        SsoConfigurationException exception = new SsoConfigurationException("Test error message", cause);

        // Assert
        assertEquals("Test error message", exception.getMessage());
        assertNull(exception.getConfigField());
        assertNull(exception.getConfigId());
        assertEquals(cause, exception.getCause());
    }

    @Test
    @DisplayName("Test constructor with message and config field")
    void testConstructor_MessageAndConfigField() {
        // Act
        SsoConfigurationException exception = new SsoConfigurationException(
            "Test error message", "clientId");

        // Assert
        assertEquals("Test error message", exception.getMessage());
        assertEquals("clientId", exception.getConfigField());
        assertNull(exception.getConfigId());
        assertNull(exception.getCause());
    }

    @Test
    @DisplayName("Test constructor with message, config field, and config ID")
    void testConstructor_AllParameters() {
        // Act
        SsoConfigurationException exception = new SsoConfigurationException(
            "Test error message", "clientId", 123L);

        // Assert
        assertEquals("Test error message", exception.getMessage());
        assertEquals("clientId", exception.getConfigField());
        assertEquals(123L, exception.getConfigId());
        assertNull(exception.getCause());
    }

    @Test
    @DisplayName("Test getConfigField returns null when not specified")
    void testGetConfigField_NullWhenNotSpecified() {
        // Act
        SsoConfigurationException exception = new SsoConfigurationException("Test");

        // Assert
        assertNull(exception.getConfigField());
    }

    @Test
    @DisplayName("Test getConfigField returns value when specified")
    void testGetConfigField_ReturnsValue() {
        // Act
        SsoConfigurationException exception = new SsoConfigurationException("Test", "redirectUri");

        // Assert
        assertEquals("redirectUri", exception.getConfigField());
    }

    @Test
    @DisplayName("Test getConfigId returns null when not specified")
    void testGetConfigId_NullWhenNotSpecified() {
        // Act
        SsoConfigurationException exception = new SsoConfigurationException("Test");

        // Assert
        assertNull(exception.getConfigId());
    }

    @Test
    @DisplayName("Test getConfigId returns value when specified")
    void testGetConfigId_ReturnsValue() {
        // Act
        SsoConfigurationException exception = new SsoConfigurationException("Test", "clientId", 456L);

        // Assert
        assertEquals(456L, exception.getConfigId());
    }
}
