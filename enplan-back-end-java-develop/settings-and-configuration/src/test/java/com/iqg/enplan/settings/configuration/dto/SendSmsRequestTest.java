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

class SendSmsRequestTest {

    private Validator validator;
    private SendSmsRequest request;

    @BeforeEach
    void setUp() {
        ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
        request = new SendSmsRequest();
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
        SendSmsRequest request = new SendSmsRequest("+1234567890", "Test message");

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
        Set<ConstraintViolation<SendSmsRequest>> violations = validator.validate(request);
        assertTrue(violations.size() >= 1);
        assertTrue(violations.stream().anyMatch(v -> v.getPropertyPath().toString().equals("phoneNumber")));
    }

    @Test
    @DisplayName("Test validation - phone number pattern")
    void testValidation_PhoneNumberPattern() {
        request.setMessage("Test message");
        request.setPhoneNumber("+1234567890");
        Set<ConstraintViolation<SendSmsRequest>> violations = validator.validate(request);
        assertFalse(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("phoneNumber")));
    }

    @Test
    @DisplayName("Test validation - phone number pattern invalid")
    void testValidation_PhoneNumberPatternInvalid() {
        request.setMessage("Test message");
        request.setPhoneNumber("invalid");
        Set<ConstraintViolation<SendSmsRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("phoneNumber")));
    }

    @Test
    @DisplayName("Test validation - phone number without +")
    void testValidation_PhoneNumberWithoutPlus() {
        request.setMessage("Test message");
        request.setPhoneNumber("1234567890");
        Set<ConstraintViolation<SendSmsRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("phoneNumber")));
    }

    @Test
    @DisplayName("Test validation - message is required")
    void testValidation_MessageRequired() {
        request.setPhoneNumber("+1234567890");
        Set<ConstraintViolation<SendSmsRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("message")));
    }

    @Test
    @DisplayName("Test validation - message cannot be blank")
    void testValidation_MessageNotBlank() {
        request.setPhoneNumber("+1234567890");
        request.setMessage("   ");
        Set<ConstraintViolation<SendSmsRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("message")));
    }

    @Test
    @DisplayName("Test validation - valid request")
    void testValidation_ValidRequest() {
        request.setPhoneNumber("+1234567890");
        request.setMessage("Test message");
        Set<ConstraintViolation<SendSmsRequest>> violations = validator.validate(request);
        assertTrue(violations.isEmpty());
    }

    @Test
    @DisplayName("Test equals and hashCode")
    void testEqualsAndHashCode() {
        SendSmsRequest request1 = new SendSmsRequest("+1234567890", "Test message");
        SendSmsRequest request2 = new SendSmsRequest("+1234567890", "Test message");
        SendSmsRequest request3 = new SendSmsRequest("+9876543210", "Test message");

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

