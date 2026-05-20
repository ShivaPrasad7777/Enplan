package com.iqg.enplan.settings.configuration.exception;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

@DisplayName("CredentialValidationException Tests")
class CredentialValidationExceptionTest {

    @Test
    @DisplayName("Test constructor with message only")
    void testConstructorWithMessage() {
        String message = "Test error message";
        CredentialValidationException exception = new CredentialValidationException(message);
        
        assertEquals(message, exception.getMessage());
        assertNull(exception.getCredentialType());
        assertEquals("CREDENTIAL_VALIDATION_ERROR", exception.getErrorCode());
        assertNull(exception.getCause());
    }

    @Test
    @DisplayName("Test constructor with message and cause")
    void testConstructorWithMessageAndCause() {
        String message = "Test error message";
        Throwable cause = new RuntimeException("Root cause");
        CredentialValidationException exception = new CredentialValidationException(message, cause);
        
        assertEquals(message, exception.getMessage());
        assertEquals(cause, exception.getCause());
        assertNull(exception.getCredentialType());
        assertEquals("CREDENTIAL_VALIDATION_ERROR", exception.getErrorCode());
    }

    @Test
    @DisplayName("Test constructor with message and credential type")
    void testConstructorWithMessageAndCredentialType() {
        String message = "Test error message";
        String credentialType = "OAUTH_TOKEN";
        CredentialValidationException exception = new CredentialValidationException(message, credentialType);
        
        assertEquals(message, exception.getMessage());
        assertEquals(credentialType, exception.getCredentialType());
        assertEquals("CREDENTIAL_VALIDATION_ERROR", exception.getErrorCode());
        assertNull(exception.getCause());
    }

    @Test
    @DisplayName("Test constructor with message, credential type, and cause")
    void testConstructorWithMessageCredentialTypeAndCause() {
        String message = "Test error message";
        String credentialType = "WEBHOOK_URL";
        Throwable cause = new IllegalArgumentException("Invalid input");
        CredentialValidationException exception = new CredentialValidationException(message, credentialType, cause);
        
        assertEquals(message, exception.getMessage());
        assertEquals(credentialType, exception.getCredentialType());
        assertEquals(cause, exception.getCause());
        assertEquals("CREDENTIAL_VALIDATION_ERROR", exception.getErrorCode());
    }

    @Test
    @DisplayName("Test getCredentialType returns null when not set")
    void testGetCredentialTypeReturnsNull() {
        CredentialValidationException exception = new CredentialValidationException("Test");
        assertNull(exception.getCredentialType());
    }

    @Test
    @DisplayName("Test getCredentialType returns correct value")
    void testGetCredentialTypeReturnsValue() {
        String credentialType = "API_KEY";
        CredentialValidationException exception = new CredentialValidationException("Test", credentialType);
        assertEquals(credentialType, exception.getCredentialType());
    }

    @Test
    @DisplayName("Test getErrorCode returns default when not set")
    void testGetErrorCodeReturnsDefault() {
        CredentialValidationException exception = new CredentialValidationException("Test");
        assertEquals("CREDENTIAL_VALIDATION_ERROR", exception.getErrorCode());
    }

    @Test
    @DisplayName("Test exception with null message")
    void testExceptionWithNullMessage() {
        CredentialValidationException exception = new CredentialValidationException((String) null);
        assertNull(exception.getMessage());
        assertEquals("CREDENTIAL_VALIDATION_ERROR", exception.getErrorCode());
    }

    @Test
    @DisplayName("Test exception with null credential type")
    void testExceptionWithNullCredentialType() {
        CredentialValidationException exception = new CredentialValidationException("Test", (String) null);
        assertNull(exception.getCredentialType());
        assertEquals("CREDENTIAL_VALIDATION_ERROR", exception.getErrorCode());
    }

    @Test
    @DisplayName("Test exception with empty credential type")
    void testExceptionWithEmptyCredentialType() {
        CredentialValidationException exception = new CredentialValidationException("Test", "");
        assertEquals("", exception.getCredentialType());
    }

    @Test
    @DisplayName("Test exception with various credential types")
    void testExceptionWithVariousCredentialTypes() {
        String[] credentialTypes = {"OAUTH_TOKEN", "WEBHOOK_URL", "API_KEY", "BEARER_TOKEN", "BASIC_AUTH"};
        
        for (String credentialType : credentialTypes) {
            CredentialValidationException exception = new CredentialValidationException("Test", credentialType);
            assertEquals(credentialType, exception.getCredentialType());
        }
    }
}

