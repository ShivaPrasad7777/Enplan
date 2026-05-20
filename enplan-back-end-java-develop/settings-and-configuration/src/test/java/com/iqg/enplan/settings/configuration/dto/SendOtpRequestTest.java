package com.iqg.enplan.settings.configuration.dto;

import static org.junit.jupiter.api.Assertions.*;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.Set;

class SendOtpRequestTest {
    private SendOtpRequest request;
    private Validator validator;

    @BeforeEach
    void setUp() {
        ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
        request = new SendOtpRequest();
    }

    @Test
    @DisplayName("Test SendOtpRequest - Equals edge cases")
    void testEqualsEdgeCases() {
        SendOtpRequest req = new SendOtpRequest("+1234567890", "session-123");
        // Self
        assertEquals(req, req);
        // Null
        assertNotEquals(req, null);
        // Different type
        assertNotEquals(req, "not a request");
        // Different phoneNumber
        SendOtpRequest diffPhone = new SendOtpRequest("+9876543210", "session-123");
        assertNotEquals(req, diffPhone);
        // Different sessionId
        SendOtpRequest diffSession = new SendOtpRequest("+1234567890", "other-session");
        assertNotEquals(req, diffSession);
        // Both fields null
        SendOtpRequest nullFields = new SendOtpRequest(null, null);
        assertNotEquals(req, nullFields);
        // One null, one empty
        SendOtpRequest emptyFields = new SendOtpRequest("", "");
        assertNotEquals(nullFields, emptyFields);
        // Both empty
        SendOtpRequest bothEmpty = new SendOtpRequest("", "");
        assertEquals(emptyFields, bothEmpty);
        // Blank phone number
        SendOtpRequest blankPhone = new SendOtpRequest("   ", "session-123");
        assertNotEquals(req, blankPhone);
    }

    @Test
    @DisplayName("Test SendOtpRequest - HashCode edge cases")
    void testHashCodeEdgeCases() {
        SendOtpRequest req1 = new SendOtpRequest(null, null);
        SendOtpRequest req2 = new SendOtpRequest("", "");
        SendOtpRequest req3 = new SendOtpRequest("+1234567890", "session-123");
        // Self hashCode
        assertEquals(req1.hashCode(), req1.hashCode());
        // Null vs empty
        assertNotEquals(req1.hashCode(), req2.hashCode());
        // Different values
        assertNotEquals(req1.hashCode(), req3.hashCode());
        // Empty vs empty
        assertEquals(req2.hashCode(), new SendOtpRequest("", "").hashCode());
        // Blank phone number
        SendOtpRequest blankPhone = new SendOtpRequest("   ", "session-123");
        assertNotEquals(req3.hashCode(), blankPhone.hashCode());
    }

    @Test
    @DisplayName("Test default constructor")
    void testDefaultConstructor() {
        assertNotNull(request);
        assertNull(request.getPhoneNumber());
        assertNull(request.getSessionId());
    }

    @Test
    @DisplayName("Test all-args constructor")
    void testAllArgsConstructor() {
        SendOtpRequest request = new SendOtpRequest("+1234567890", "session-123");

        assertEquals("+1234567890", request.getPhoneNumber());
        assertEquals("session-123", request.getSessionId());
    }

    @Test
    @DisplayName("Test setters and getters")
    void testSettersAndGetters() {
        request.setPhoneNumber("+1234567890");
        request.setSessionId("session-123");

        assertEquals("+1234567890", request.getPhoneNumber());
        assertEquals("session-123", request.getSessionId());
    }

    @Test
    @DisplayName("Test validation - phone number is required")
    void testValidation_PhoneNumberRequired() {
        request.setPhoneNumber(null);
        Set<ConstraintViolation<SendOtpRequest>> violations = validator.validate(request);
        assertTrue(violations.size() >= 1);
        assertTrue(violations.stream().anyMatch(v -> v.getPropertyPath().toString().equals("phoneNumber")));
    }

    @Test
    @DisplayName("Test validation - phone number cannot be blank")
    void testValidation_PhoneNumberNotBlank() {
        request.setPhoneNumber("   ");
        Set<ConstraintViolation<SendOtpRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("phoneNumber")));
    }

    @Test
    @DisplayName("Test validation - phone number pattern with +")
    void testValidation_PhoneNumberPatternWithPlus() {
        request.setPhoneNumber("+1234567890");
        Set<ConstraintViolation<SendOtpRequest>> violations = validator.validate(request);
        assertFalse(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("phoneNumber")));
    }

    @Test
    @DisplayName("Test validation - phone number pattern without +")
    void testValidation_PhoneNumberPatternWithoutPlus() {
        request.setPhoneNumber("1234567890");
        Set<ConstraintViolation<SendOtpRequest>> violations = validator.validate(request);
        assertFalse(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("phoneNumber")));
    }

    @Test
    @DisplayName("Test validation - phone number pattern invalid")
    void testValidation_PhoneNumberPatternInvalid() {
        request.setPhoneNumber("invalid");
        Set<ConstraintViolation<SendOtpRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("phoneNumber")));
    }

    @Test
    @DisplayName("Test validation - phone number too short")
    void testValidation_PhoneNumberTooShort() {
        request.setPhoneNumber("12345");
        Set<ConstraintViolation<SendOtpRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("phoneNumber")));
    }

    @Test
    @DisplayName("Test validation - phone number too long")
    void testValidation_PhoneNumberTooLong() {
        request.setPhoneNumber("1234567890123456");
        Set<ConstraintViolation<SendOtpRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("phoneNumber")));
    }

    @Test
    @DisplayName("Test validation - session ID is optional")
    void testValidation_SessionIdOptional() {
        request.setPhoneNumber("+1234567890");
        Set<ConstraintViolation<SendOtpRequest>> violations = validator.validate(request);
        assertFalse(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("sessionId")));
    }

    @Test
    @DisplayName("Test equals and hashCode")
    void testEqualsAndHashCode() {
        SendOtpRequest request1 = new SendOtpRequest("+1234567890", "session-123");
        SendOtpRequest request2 = new SendOtpRequest("+1234567890", "session-123");
        SendOtpRequest request3 = new SendOtpRequest("+9876543210", "session-123");

        assertEquals(request1, request2);
        assertEquals(request1.hashCode(), request2.hashCode());
        assertNotEquals(request1, request3);
    }

    @Test
    @DisplayName("Test toString")
    void testToString() {
        request.setPhoneNumber("+1234567890");
        String toString = request.toString();
        assertNotNull(toString);
    }
}

