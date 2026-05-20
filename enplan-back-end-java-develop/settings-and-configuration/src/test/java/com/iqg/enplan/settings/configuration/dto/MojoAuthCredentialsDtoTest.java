package com.iqg.enplan.settings.configuration.dto;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;

import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

class MojoAuthCredentialsDtoTest {
    @Test
    @DisplayName("Test all constructors")
    void testConstructors() {
        MojoAuthCredentialsDto empty = new MojoAuthCredentialsDto();
        assertNull(empty.getClientId());
        assertNull(empty.getIdpUrl());

        MojoAuthCredentialsDto full = new MojoAuthCredentialsDto("id", "url");
        assertEquals("id", full.getClientId());
        assertEquals("url", full.getIdpUrl());
    }

    @Test
    @DisplayName("Test equals, hashCode, toString")
    void testEqualsHashCodeToString() {
        MojoAuthCredentialsDto dto1 = new MojoAuthCredentialsDto("a", "b");
        MojoAuthCredentialsDto dto2 = new MojoAuthCredentialsDto("a", "b");
        assertEquals(dto1, dto2);
        assertEquals(dto1.hashCode(), dto2.hashCode());
        assertTrue(dto1.toString().contains("a"));
    }

    private Validator validator;
    private MojoAuthCredentialsDto dto;

    @BeforeEach
    void setUp() {
        ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
        
        dto = new MojoAuthCredentialsDto();
        dto.setClientId("test-client-id");
        dto.setIdpUrl("https://api.mojoauth.com");
    }

    @Test
    @DisplayName("Test valid DTO")
    void testValidDto() {
        Set<ConstraintViolation<MojoAuthCredentialsDto>> violations = validator.validate(dto);
        assertTrue(violations.isEmpty());
    }

    @Test
    @DisplayName("Test getters and setters")
    void testGettersAndSetters() {
        assertEquals("test-client-id", dto.getClientId());
        assertEquals("https://api.mojoauth.com", dto.getIdpUrl());
    }
}

