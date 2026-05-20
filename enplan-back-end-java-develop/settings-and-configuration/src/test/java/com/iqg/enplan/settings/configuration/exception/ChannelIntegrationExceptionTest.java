package com.iqg.enplan.settings.configuration.exception;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

@DisplayName("ChannelIntegrationException Tests")
class ChannelIntegrationExceptionTest {

    @Test
    @DisplayName("Test constructor with message only")
    void testConstructorWithMessage() {
        String message = "Test error message";
        ChannelIntegrationException exception = new ChannelIntegrationException(message);
        
        assertEquals(message, exception.getMessage());
        assertNull(exception.getProvider());
        assertEquals("CHANNEL_INTEGRATION_ERROR", exception.getErrorCode());
        assertNull(exception.getCause());
    }

    @Test
    @DisplayName("Test constructor with message and cause")
    void testConstructorWithMessageAndCause() {
        String message = "Test error message";
        Throwable cause = new RuntimeException("Root cause");
        ChannelIntegrationException exception = new ChannelIntegrationException(message, cause);
        
        assertEquals(message, exception.getMessage());
        assertEquals(cause, exception.getCause());
        assertNull(exception.getProvider());
        assertEquals("CHANNEL_INTEGRATION_ERROR", exception.getErrorCode());
    }

    @Test
    @DisplayName("Test constructor with message and provider")
    void testConstructorWithMessageAndProvider() {
        String message = "Test error message";
        String provider = "SLACK";
        ChannelIntegrationException exception = new ChannelIntegrationException(message, provider);
        
        assertEquals(message, exception.getMessage());
        assertEquals(provider, exception.getProvider());
        assertEquals("CHANNEL_INTEGRATION_ERROR", exception.getErrorCode());
        assertNull(exception.getCause());
    }

    @Test
    @DisplayName("Test constructor with message, provider, and cause")
    void testConstructorWithMessageProviderAndCause() {
        String message = "Test error message";
        String provider = "TEAMS";
        Throwable cause = new IllegalArgumentException("Invalid input");
        ChannelIntegrationException exception = new ChannelIntegrationException(message, provider, cause);
        
        assertEquals(message, exception.getMessage());
        assertEquals(provider, exception.getProvider());
        assertEquals(cause, exception.getCause());
        assertEquals("CHANNEL_INTEGRATION_ERROR", exception.getErrorCode());
    }

    @Test
    @DisplayName("Test constructor with message, error code, and provider")
    void testConstructorWithMessageErrorCodeAndProvider() {
        String message = "Test error message";
        String errorCode = "CUSTOM_ERROR_CODE";
        String provider = "SLACK";
        ChannelIntegrationException exception = new ChannelIntegrationException(message, errorCode, provider);
        
        assertEquals(message, exception.getMessage());
        assertEquals(provider, exception.getProvider());
        assertEquals(errorCode, exception.getErrorCode());
        assertNull(exception.getCause());
    }

    @Test
    @DisplayName("Test getProvider returns null when not set")
    void testGetProviderReturnsNull() {
        ChannelIntegrationException exception = new ChannelIntegrationException("Test");
        assertNull(exception.getProvider());
    }

    @Test
    @DisplayName("Test getProvider returns correct value")
    void testGetProviderReturnsValue() {
        String provider = "MICROSOFT_TEAMS";
        ChannelIntegrationException exception = new ChannelIntegrationException("Test", provider);
        assertEquals(provider, exception.getProvider());
    }

    @Test
    @DisplayName("Test getErrorCode returns default when not set")
    void testGetErrorCodeReturnsDefault() {
        ChannelIntegrationException exception = new ChannelIntegrationException("Test");
        assertEquals("CHANNEL_INTEGRATION_ERROR", exception.getErrorCode());
    }

    @Test
    @DisplayName("Test getErrorCode returns custom value when set")
    void testGetErrorCodeReturnsCustom() {
        String errorCode = "WEBHOOK_VALIDATION_ERROR";
        ChannelIntegrationException exception = new ChannelIntegrationException("Test", errorCode, "SLACK");
        assertEquals(errorCode, exception.getErrorCode());
    }

    @Test
    @DisplayName("Test exception with null message")
    void testExceptionWithNullMessage() {
        ChannelIntegrationException exception = new ChannelIntegrationException((String) null);
        assertNull(exception.getMessage());
        assertEquals("CHANNEL_INTEGRATION_ERROR", exception.getErrorCode());
    }

    @Test
    @DisplayName("Test exception with null provider")
    void testExceptionWithNullProvider() {
        ChannelIntegrationException exception = new ChannelIntegrationException("Test", (String) null);
        assertNull(exception.getProvider());
        assertEquals("CHANNEL_INTEGRATION_ERROR", exception.getErrorCode());
    }

    @Test
    @DisplayName("Test exception with empty provider")
    void testExceptionWithEmptyProvider() {
        ChannelIntegrationException exception = new ChannelIntegrationException("Test", "");
        assertEquals("", exception.getProvider());
    }
}

