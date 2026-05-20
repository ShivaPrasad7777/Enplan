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

class SendWhatsAppRequestTest {

    private Validator validator;
    private SendWhatsAppRequest request;

    @BeforeEach
    void setUp() {
        ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
        request = new SendWhatsAppRequest();
    }

    @Test
    @DisplayName("Test default constructor")
    void testDefaultConstructor() {
        assertNotNull(request);
        assertNull(request.getPhoneNumber());
        assertNull(request.getMessage());
    }

    @Test
    @DisplayName("Test all-args constructor")
    void testAllArgsConstructor() {
        SendWhatsAppRequest request = new SendWhatsAppRequest("+1234567890", "Test message");

        assertEquals("+1234567890", request.getPhoneNumber());
        assertEquals("Test message", request.getMessage());
    }

    @Test
    @DisplayName("Test setters and getters")
    void testSettersAndGetters() {
        request.setPhoneNumber("+1234567890");
        request.setMessage("Test message");

        assertEquals("+1234567890", request.getPhoneNumber());
        assertEquals("Test message", request.getMessage());
    }

    @Test
    @DisplayName("Test validation - phone number is required")
    void testValidation_PhoneNumberRequired() {
        Set<ConstraintViolation<SendWhatsAppRequest>> violations = validator.validate(request);
        assertTrue(violations.size() >= 1);
        assertTrue(violations.stream().anyMatch(v -> v.getPropertyPath().toString().equals("phoneNumber")));
    }

    @Test
    @DisplayName("Test validation - phone number pattern")
    void testValidation_PhoneNumberPattern() {
        request.setMessage("Test message");
        request.setPhoneNumber("+1234567890");
        Set<ConstraintViolation<SendWhatsAppRequest>> violations = validator.validate(request);
        assertFalse(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("phoneNumber")));
    }

    @Test
    @DisplayName("Test validation - phone number pattern invalid")
    void testValidation_PhoneNumberPatternInvalid() {
        request.setMessage("Test message");
        request.setPhoneNumber("invalid");
        Set<ConstraintViolation<SendWhatsAppRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("phoneNumber")));
    }

    @Test
    @DisplayName("Test validation - phone number without +")
    void testValidation_PhoneNumberWithoutPlus() {
        request.setMessage("Test message");
        request.setPhoneNumber("1234567890");
        Set<ConstraintViolation<SendWhatsAppRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("phoneNumber")));
    }

    @Test
    @DisplayName("Test validation - message is required")
    void testValidation_MessageRequired() {
        request.setPhoneNumber("+1234567890");
        Set<ConstraintViolation<SendWhatsAppRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("message")));
    }

    @Test
    @DisplayName("Test validation - message cannot be blank")
    void testValidation_MessageNotBlank() {
        request.setPhoneNumber("+1234567890");
        request.setMessage("   ");
        Set<ConstraintViolation<SendWhatsAppRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("message")));
    }

    @Test
    @DisplayName("Test validation - valid request")
    void testValidation_ValidRequest() {
        request.setPhoneNumber("+1234567890");
        request.setMessage("Test message");
        Set<ConstraintViolation<SendWhatsAppRequest>> violations = validator.validate(request);
        assertTrue(violations.isEmpty());
    }

    @Test
    @DisplayName("Test equals and hashCode")
    void testEqualsAndHashCode() {
        SendWhatsAppRequest request1 = new SendWhatsAppRequest("+1234567890", "Test message");
        SendWhatsAppRequest request2 = new SendWhatsAppRequest("+1234567890", "Test message");
        SendWhatsAppRequest request3 = new SendWhatsAppRequest("+9876543210", "Test message");

        assertEquals(request1, request2);
        assertEquals(request1.hashCode(), request2.hashCode());
        assertNotEquals(request1, request3);
    }

    @Test
    @DisplayName("Test toString")
    void testToString() {
        request.setPhoneNumber("+1234567890");
        request.setMessage("Test message");
        String toString = request.toString();
        assertNotNull(toString);
    }
}

