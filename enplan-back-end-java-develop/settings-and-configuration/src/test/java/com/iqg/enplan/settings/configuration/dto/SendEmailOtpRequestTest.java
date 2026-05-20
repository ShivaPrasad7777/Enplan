package com.iqg.enplan.settings.configuration.dto;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

class SendEmailOtpRequestTest {

    private Validator validator;
    private SendEmailOtpRequest request;

    @BeforeEach
    void setUp() {
        ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
        request = new SendEmailOtpRequest();
    }

    @Test
    @DisplayName("Test default constructor")
    void testDefaultConstructor() {
        assertNotNull(request);
        assertNull(request.getEmailAddress());
        assertNull(request.getSessionId());
    }

    @Test
    @DisplayName("Test all-args constructor")
    void testAllArgsConstructor() {
        SendEmailOtpRequest request = new SendEmailOtpRequest("test@example.com", "session-123");

        assertEquals("test@example.com", request.getEmailAddress());
        assertEquals("session-123", request.getSessionId());
    }

    @Test
    @DisplayName("Test setters and getters")
    void testSettersAndGetters() {
        request.setEmailAddress("test@example.com");
        request.setSessionId("session-123");

        assertEquals("test@example.com", request.getEmailAddress());
        assertEquals("session-123", request.getSessionId());
    }

    @Test
    @DisplayName("Test validation - email address is required")
    void testValidation_EmailAddressRequired() {
        Set<ConstraintViolation<SendEmailOtpRequest>> violations = validator.validate(request);
        assertTrue(violations.size() >= 1);
        assertTrue(violations.stream().anyMatch(v -> v.getPropertyPath().toString().equals("emailAddress")));
    }

    @Test
    @DisplayName("Test validation - email address cannot be blank")
    void testValidation_EmailAddressNotBlank() {
        request.setEmailAddress("   ");
        Set<ConstraintViolation<SendEmailOtpRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("emailAddress")));
    }

    @Test
    @DisplayName("Test validation - email address format")
    void testValidation_EmailAddressFormat() {
        request.setEmailAddress("test@example.com");
        Set<ConstraintViolation<SendEmailOtpRequest>> violations = validator.validate(request);
        assertFalse(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("emailAddress")));
    }

    @Test
    @DisplayName("Test validation - email address invalid format")
    void testValidation_EmailAddressInvalidFormat() {
        request.setEmailAddress("invalid-email");
        Set<ConstraintViolation<SendEmailOtpRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("emailAddress")));
    }

    @Test
    @DisplayName("Test validation - session ID is optional")
    void testValidation_SessionIdOptional() {
        request.setEmailAddress("test@example.com");
        Set<ConstraintViolation<SendEmailOtpRequest>> violations = validator.validate(request);
        assertFalse(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("sessionId")));
    }

    @Test
    @DisplayName("Test validation - valid request")
    void testValidation_ValidRequest() {
        request.setEmailAddress("test@example.com");
        request.setSessionId("session-123");
        Set<ConstraintViolation<SendEmailOtpRequest>> violations = validator.validate(request);
        assertTrue(violations.isEmpty());
    }

    @Test
    @DisplayName("Test equals method with null and different class")
    void testEqualsWithNullAndDifferentClass() {
        SendEmailOtpRequest request1 = new SendEmailOtpRequest("test@example.com", "session-123");
        assertNotEquals(request1, null);
        assertNotEquals(request1, "Some String");
    }

    @Test
    @DisplayName("Test hashCode with different objects")
    void testHashCodeWithDifferentObjects() {
        SendEmailOtpRequest request1 = new SendEmailOtpRequest("test@example.com", "session-123");
        SendEmailOtpRequest request2 = new SendEmailOtpRequest("other@example.com", "session-456");
        assertNotEquals(request1.hashCode(), request2.hashCode());
    }

    @Test
    @DisplayName("Test toString content")
    void testToStringContent() {
        request.setEmailAddress("test@example.com");
        request.setSessionId("session-123");
        String toString = request.toString();
        assertTrue(toString.contains("test@example.com"));
        assertTrue(toString.contains("session-123"));
    }

    @Test
    @DisplayName("Test equals and hashCode")
    void testEqualsAndHashCode() {
        SendEmailOtpRequest request1 = new SendEmailOtpRequest("test@example.com", "session-123");
        SendEmailOtpRequest request2 = new SendEmailOtpRequest("test@example.com", "session-123");
        SendEmailOtpRequest request3 = new SendEmailOtpRequest("other@example.com", "session-123");

        assertEquals(request1, request2);
        assertEquals(request1.hashCode(), request2.hashCode());
        assertNotEquals(request1, request3);
    }

    @Test
    @DisplayName("Test toString")
    void testToString() {
        request.setEmailAddress("test@example.com");
        String toString = request.toString();
        assertNotNull(toString);
    }

    @Test
    @DisplayName("Test equals method with different session IDs")
    void testEqualsWithDifferentSessionIds() {
        SendEmailOtpRequest request1 = new SendEmailOtpRequest("test@example.com", "session-123");
        SendEmailOtpRequest request2 = new SendEmailOtpRequest("test@example.com", "session-456");

        assertNotEquals(request1, request2);
    }

    @Test
    @DisplayName("Test equals method with different email addresses")
    void testEqualsWithDifferentEmailAddresses() {
        SendEmailOtpRequest request1 = new SendEmailOtpRequest("test1@example.com", "session-123");
        SendEmailOtpRequest request2 = new SendEmailOtpRequest("test2@example.com", "session-123");

        assertNotEquals(request1, request2);
    }

    @Test
    @DisplayName("Test hashCode with null fields")
    void testHashCodeWithNullFields() {
        SendEmailOtpRequest request1 = new SendEmailOtpRequest(null, "session-123");
        SendEmailOtpRequest request2 = new SendEmailOtpRequest(null, "session-123");

        assertEquals(request1.hashCode(), request2.hashCode());
    }

    @Test
    @DisplayName("Test equals method with null email and session ID")
    void testEqualsWithNullEmailAndSessionId() {
        SendEmailOtpRequest request1 = new SendEmailOtpRequest(null, null);
        SendEmailOtpRequest request2 = new SendEmailOtpRequest(null, null);

        assertEquals(request1, request2);
        assertEquals(request1.hashCode(), request2.hashCode());
    }

    @Test
    @DisplayName("Test equals method with one null field")
    void testEqualsWithOneNullField() {
        SendEmailOtpRequest request1 = new SendEmailOtpRequest("test@example.com", null);
        SendEmailOtpRequest request2 = new SendEmailOtpRequest("test@example.com", "session-123");

        assertNotEquals(request1, request2);
    }

    @Test
    @DisplayName("Test hashCode with different email and session ID")
    void testHashCodeWithDifferentFields() {
        SendEmailOtpRequest request1 = new SendEmailOtpRequest("test1@example.com", "session-123");
        SendEmailOtpRequest request2 = new SendEmailOtpRequest("test2@example.com", "session-456");

        assertNotEquals(request1.hashCode(), request2.hashCode());
    }
}

