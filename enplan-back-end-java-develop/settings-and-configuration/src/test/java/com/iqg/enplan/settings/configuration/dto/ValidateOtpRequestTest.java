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

class ValidateOtpRequestTest {

    private Validator validator;
    private ValidateOtpRequest request;

    @BeforeEach
    void setUp() {
        ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
        request = new ValidateOtpRequest();
    }

    @Test
    @DisplayName("Test default constructor")
    void testDefaultConstructor() {
        assertNotNull(request);
        assertNull(request.getPhoneNumber());
        assertNull(request.getOtpCode());
    }

    @Test
    @DisplayName("Test all-args constructor")
    void testAllArgsConstructor() {
        ValidateOtpRequest request = new ValidateOtpRequest("+1234567890", "123456");

        assertEquals("+1234567890", request.getPhoneNumber());
        assertEquals("123456", request.getOtpCode());
    }

    @Test
    @DisplayName("Test setters and getters")
    void testSettersAndGetters() {
        request.setPhoneNumber("+1234567890");
        request.setOtpCode("123456");

        assertEquals("+1234567890", request.getPhoneNumber());
        assertEquals("123456", request.getOtpCode());
    }

    @Test
    @DisplayName("Test validation - phone number is required")
    void testValidation_PhoneNumberRequired() {
        Set<ConstraintViolation<ValidateOtpRequest>> violations = validator.validate(request);
        assertTrue(violations.size() >= 1);
        assertTrue(violations.stream().anyMatch(v -> v.getPropertyPath().toString().equals("phoneNumber")));
    }

    @Test
    @DisplayName("Test validation - phone number cannot be blank")
    void testValidation_PhoneNumberNotBlank() {
        request.setPhoneNumber("   ");
        Set<ConstraintViolation<ValidateOtpRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("phoneNumber")));
    }

    @Test
    @DisplayName("Test validation - phone number pattern")
    void testValidation_PhoneNumberPattern() {
        request.setOtpCode("123456");
        request.setPhoneNumber("+1234567890");
        Set<ConstraintViolation<ValidateOtpRequest>> violations = validator.validate(request);
        assertFalse(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("phoneNumber")));
    }

    @Test
    @DisplayName("Test validation - phone number pattern invalid")
    void testValidation_PhoneNumberPatternInvalid() {
        request.setOtpCode("123456");
        request.setPhoneNumber("1234567890");
        Set<ConstraintViolation<ValidateOtpRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("phoneNumber")));
    }

    @Test
    @DisplayName("Test validation - OTP code is required")
    void testValidation_OtpCodeRequired() {
        request.setPhoneNumber("+1234567890");
        Set<ConstraintViolation<ValidateOtpRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("otpCode")));
    }

    @Test
    @DisplayName("Test validation - OTP code cannot be blank")
    void testValidation_OtpCodeNotBlank() {
        request.setPhoneNumber("+1234567890");
        request.setOtpCode("   ");
        Set<ConstraintViolation<ValidateOtpRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("otpCode")));
    }

    @Test
    @DisplayName("Test validation - OTP code pattern")
    void testValidation_OtpCodePattern() {
        request.setPhoneNumber("+1234567890");
        request.setOtpCode("123456");
        Set<ConstraintViolation<ValidateOtpRequest>> violations = validator.validate(request);
        assertFalse(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("otpCode")));
    }

    @Test
    @DisplayName("Test validation - OTP code pattern invalid - too short")
    void testValidation_OtpCodePatternTooShort() {
        request.setPhoneNumber("+1234567890");
        request.setOtpCode("12345");
        Set<ConstraintViolation<ValidateOtpRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("otpCode")));
    }

    @Test
    @DisplayName("Test validation - OTP code pattern invalid - too long")
    void testValidation_OtpCodePatternTooLong() {
        request.setPhoneNumber("+1234567890");
        request.setOtpCode("1234567");
        Set<ConstraintViolation<ValidateOtpRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("otpCode")));
    }

    @Test
    @DisplayName("Test validation - OTP code pattern invalid - non-numeric")
    void testValidation_OtpCodePatternNonNumeric() {
        request.setPhoneNumber("+1234567890");
        request.setOtpCode("abcdef");
        Set<ConstraintViolation<ValidateOtpRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("otpCode")));
    }

    @Test
    @DisplayName("Test validation - valid request")
    void testValidation_ValidRequest() {
        request.setPhoneNumber("+1234567890");
        request.setOtpCode("123456");
        Set<ConstraintViolation<ValidateOtpRequest>> violations = validator.validate(request);
        assertTrue(violations.isEmpty());
    }

    @Test
    @DisplayName("Test equals and hashCode")
    void testEqualsAndHashCode() {
        ValidateOtpRequest request1 = new ValidateOtpRequest("+1234567890", "123456");
        ValidateOtpRequest request2 = new ValidateOtpRequest("+1234567890", "123456");
        ValidateOtpRequest request3 = new ValidateOtpRequest("+9876543210", "123456");

        assertEquals(request1, request2);
        assertEquals(request1.hashCode(), request2.hashCode());
        assertNotEquals(request1, request3);
    }

    @Test
    @DisplayName("Test toString")
    void testToString() {
        request.setPhoneNumber("+1234567890");
        request.setOtpCode("123456");
        String toString = request.toString();
        assertNotNull(toString);
    }
}

