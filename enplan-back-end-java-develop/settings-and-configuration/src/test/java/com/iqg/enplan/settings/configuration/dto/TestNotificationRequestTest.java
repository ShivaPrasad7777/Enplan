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

class TestNotificationRequestTest {

    private TestNotificationRequest request;
    private Validator validator;

    @BeforeEach
    void setUp() {
        ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
        request = new TestNotificationRequest();
    }

    @Test
    @DisplayName("Test TestNotificationRequest - Default Constructor")
    void testDefaultConstructor() {
        assertNotNull(request);
        assertNull(request.getMessage());
        assertNull(request.getProvider());
    }

    @Test
    @DisplayName("Test TestNotificationRequest - Setters and Getters")
    void testSettersAndGetters() {
        request.setMessage("Test notification message");
        request.setProvider("Twilio");

        assertEquals("Test notification message", request.getMessage());
        assertEquals("Twilio", request.getProvider());
    }

    @Test
    @DisplayName("Test TestNotificationRequest - AllArgsConstructor")
    void testAllArgsConstructor() {
        TestNotificationRequest request = new TestNotificationRequest(
                "Test message", "Twilio"
        );

        assertEquals("Test message", request.getMessage());
        assertEquals("Twilio", request.getProvider());
    }

    @Test
    @DisplayName("Test TestNotificationRequest - Validation: Message required")
    void testValidation_MessageRequired() {
        Set<ConstraintViolation<TestNotificationRequest>> violations = validator.validate(request);
        assertTrue(violations.size() >= 1);
        assertTrue(violations.stream().anyMatch(v -> v.getPropertyPath().toString().equals("message")));
    }

    @Test
    @DisplayName("Test TestNotificationRequest - Validation: Message not blank")
    void testValidation_MessageNotBlank() {
        request.setMessage("");
        Set<ConstraintViolation<TestNotificationRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("message")));
    }

    @Test
    @DisplayName("Test TestNotificationRequest - Validation: Message max length")
    void testValidation_MessageMaxLength() {
        request.setMessage("a".repeat(5001));
        Set<ConstraintViolation<TestNotificationRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("message") && 
            v.getMessage().contains("5000")));
    }

    @Test
    @DisplayName("Test TestNotificationRequest - Validation: Valid message")
    void testValidation_ValidMessage() {
        request.setMessage("Valid test message");
        Set<ConstraintViolation<TestNotificationRequest>> violations = validator.validate(request);
        assertFalse(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("message")));
    }

    @Test
    @DisplayName("Test TestNotificationRequest - Validation: Message at max length")
    void testValidation_MessageAtMaxLength() {
        request.setMessage("a".repeat(5000));
        Set<ConstraintViolation<TestNotificationRequest>> violations = validator.validate(request);
        assertFalse(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("message")));
    }

    @Test
    @DisplayName("Test TestNotificationRequest - Equals and hashCode")
    void testEqualsAndHashCode() {
        TestNotificationRequest request1 = new TestNotificationRequest("Test message", "Twilio");
        TestNotificationRequest request2 = new TestNotificationRequest("Test message", "Twilio");
        TestNotificationRequest request3 = new TestNotificationRequest("Different message", "Twilio");

        assertEquals(request1, request2);
        assertEquals(request1.hashCode(), request2.hashCode());
        assertNotEquals(request1, request3);
    }

    @Test
    @DisplayName("Test TestNotificationRequest - ToString")
    void testToString() {
        request.setMessage("Test message");
        request.setProvider("Twilio");
        String toString = request.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("Test message") || toString.contains("Twilio"));
    }

    @Test
    @DisplayName("Test TestNotificationRequest - Null provider")
    void testNullProvider() {
        request.setMessage("Test message");
        request.setProvider(null);

        assertEquals("Test message", request.getMessage());
        assertNull(request.getProvider());
    }
}

