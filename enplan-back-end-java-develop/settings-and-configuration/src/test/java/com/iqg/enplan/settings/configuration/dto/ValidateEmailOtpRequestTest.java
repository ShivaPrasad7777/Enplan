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

@DisplayName("ValidateEmailOtpRequest Tests")
class ValidateEmailOtpRequestTest {

    private Validator validator;

    @BeforeEach
    void setUp() {
        ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
    }

    @Test
    @DisplayName("Test valid ValidateEmailOtpRequest")
    void testValidRequest() {
        ValidateEmailOtpRequest request = new ValidateEmailOtpRequest();
        request.setEmailAddress("test@example.com");
        request.setOtpCode("123456");

        Set<ConstraintViolation<ValidateEmailOtpRequest>> violations = validator.validate(request);
        assertTrue(violations.isEmpty());
    }

    @Test
    @DisplayName("Test null email address")
    void testNullEmailAddress() {
        ValidateEmailOtpRequest request = new ValidateEmailOtpRequest();
        request.setEmailAddress(null);
        request.setOtpCode("123456");

        Set<ConstraintViolation<ValidateEmailOtpRequest>> violations = validator.validate(request);
        assertEquals(1, violations.size());
        assertEquals("Email address is required", violations.iterator().next().getMessage());
    }

    @Test
    @DisplayName("Test blank email address")
    void testBlankEmailAddress() {
        ValidateEmailOtpRequest request = new ValidateEmailOtpRequest();
        request.setEmailAddress("");
        request.setOtpCode("123456");

        Set<ConstraintViolation<ValidateEmailOtpRequest>> violations = validator.validate(request);
        assertEquals(1, violations.size());
        assertEquals("Email address is required", violations.iterator().next().getMessage());
    }

    @Test
    @DisplayName("Test invalid email format")
    void testInvalidEmailFormat() {
        ValidateEmailOtpRequest request = new ValidateEmailOtpRequest();
        request.setEmailAddress("invalid-email");
        request.setOtpCode("123456");

        Set<ConstraintViolation<ValidateEmailOtpRequest>> violations = validator.validate(request);
        assertEquals(1, violations.size());
        assertEquals("Email address must be valid", violations.iterator().next().getMessage());
    }

    @Test
    @DisplayName("Test null OTP code")
    void testNullOtpCode() {
        ValidateEmailOtpRequest request = new ValidateEmailOtpRequest();
        request.setEmailAddress("test@example.com");
        request.setOtpCode(null);

        Set<ConstraintViolation<ValidateEmailOtpRequest>> violations = validator.validate(request);
        assertEquals(1, violations.size());
        assertEquals("OTP code is required", violations.iterator().next().getMessage());
    }

    @Test
    @DisplayName("Test blank OTP code")
    void testBlankOtpCode() {
        ValidateEmailOtpRequest request = new ValidateEmailOtpRequest();
        request.setEmailAddress("test@example.com");
        request.setOtpCode("");

        Set<ConstraintViolation<ValidateEmailOtpRequest>> violations = validator.validate(request);
        // Both @NotBlank and @Pattern may trigger for blank string
        assertTrue(violations.size() >= 1);
        // Check that at least one violation mentions OTP code
        assertTrue(violations.stream().anyMatch(v -> 
            v.getMessage().contains("OTP code") || v.getMessage().contains("required") || 
            v.getMessage().contains("6 digits")));
    }

    @Test
    @DisplayName("Test invalid OTP code format - too short")
    void testInvalidOtpCodeTooShort() {
        ValidateEmailOtpRequest request = new ValidateEmailOtpRequest();
        request.setEmailAddress("test@example.com");
        request.setOtpCode("12345");

        Set<ConstraintViolation<ValidateEmailOtpRequest>> violations = validator.validate(request);
        assertEquals(1, violations.size());
        assertEquals("OTP code must be 6 digits", violations.iterator().next().getMessage());
    }

    @Test
    @DisplayName("Test invalid OTP code format - too long")
    void testInvalidOtpCodeTooLong() {
        ValidateEmailOtpRequest request = new ValidateEmailOtpRequest();
        request.setEmailAddress("test@example.com");
        request.setOtpCode("1234567");

        Set<ConstraintViolation<ValidateEmailOtpRequest>> violations = validator.validate(request);
        assertEquals(1, violations.size());
        assertEquals("OTP code must be 6 digits", violations.iterator().next().getMessage());
    }

    @Test
    @DisplayName("Test invalid OTP code format - non-numeric")
    void testInvalidOtpCodeNonNumeric() {
        ValidateEmailOtpRequest request = new ValidateEmailOtpRequest();
        request.setEmailAddress("test@example.com");
        request.setOtpCode("abcdef");

        Set<ConstraintViolation<ValidateEmailOtpRequest>> violations = validator.validate(request);
        assertEquals(1, violations.size());
        assertEquals("OTP code must be 6 digits", violations.iterator().next().getMessage());
    }

    @Test
    @DisplayName("Test allArgsConstructor")
    void testAllArgsConstructor() {
        ValidateEmailOtpRequest request = new ValidateEmailOtpRequest("test@example.com", "123456");
        
        assertEquals("test@example.com", request.getEmailAddress());
        assertEquals("123456", request.getOtpCode());
    }

    @Test
    @DisplayName("Test noArgsConstructor and setters")
    void testNoArgsConstructorAndSetters() {
        ValidateEmailOtpRequest request = new ValidateEmailOtpRequest();
        request.setEmailAddress("test@example.com");
        request.setOtpCode("123456");
        
        assertEquals("test@example.com", request.getEmailAddress());
        assertEquals("123456", request.getOtpCode());
    }

    @Test
    @DisplayName("Test equals and hashCode")
    void testEqualsAndHashCode() {
        ValidateEmailOtpRequest request1 = new ValidateEmailOtpRequest("test@example.com", "123456");
        ValidateEmailOtpRequest request2 = new ValidateEmailOtpRequest("test@example.com", "123456");
        ValidateEmailOtpRequest request3 = new ValidateEmailOtpRequest("other@example.com", "123456");
        
        assertEquals(request1, request2);
        assertNotEquals(request1, request3);
        assertEquals(request1.hashCode(), request2.hashCode());
    }

    @Test
    @DisplayName("Test toString")
    void testToString() {
        ValidateEmailOtpRequest request = new ValidateEmailOtpRequest("test@example.com", "123456");
        String toString = request.toString();
        
        assertNotNull(toString);
        assertTrue(toString.contains("test@example.com"));
        assertTrue(toString.contains("123456"));
    }
}

