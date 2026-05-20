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

class WhatsAppCredentialsDtoTest {
        @Test
        @DisplayName("Test canEqual and equals with different types and null")
        void testCanEqualAndEqualsEdgeCases() {
            WhatsAppCredentialsDto dto = new WhatsAppCredentialsDto("a", "b", "c");
            assertFalse(dto.equals(null));
            assertFalse(dto.equals("not a dto"));
            assertTrue(dto.canEqual(new WhatsAppCredentialsDto()));
        }

        @Test
        @DisplayName("Test hashCode with null fields")
        void testHashCodeWithNullFields() {
            WhatsAppCredentialsDto dto = new WhatsAppCredentialsDto(null, null, null);
            // Just call hashCode to ensure no exception
            assertDoesNotThrow(dto::hashCode);
        }

        @Test
        @DisplayName("Test toString with null fields")
        void testToStringWithNullFields() {
            WhatsAppCredentialsDto dto = new WhatsAppCredentialsDto(null, null, null);
            String str = dto.toString();
            assertNotNull(str);
            assertTrue(str.contains("WhatsAppCredentialsDto"));
        }
    @Test
    @DisplayName("Test all constructors")
    void testConstructors() {
        WhatsAppCredentialsDto empty = new WhatsAppCredentialsDto();
        assertNull(empty.getAccountSid());
        assertNull(empty.getAuthToken());
        assertNull(empty.getPhoneNumber());

        WhatsAppCredentialsDto full = new WhatsAppCredentialsDto("sid", "token", "+123");
        assertEquals("sid", full.getAccountSid());
        assertEquals("token", full.getAuthToken());
        assertEquals("+123", full.getPhoneNumber());
    }

    @Test
    @DisplayName("Test equals, hashCode, toString")
    void testEqualsHashCodeToString() {
        WhatsAppCredentialsDto dto1 = new WhatsAppCredentialsDto("a", "b", "c");
        WhatsAppCredentialsDto dto2 = new WhatsAppCredentialsDto("a", "b", "c");
        assertEquals(dto1, dto2);
        assertEquals(dto1.hashCode(), dto2.hashCode());
        assertTrue(dto1.toString().contains("a"));
    }

    private Validator validator;
    private WhatsAppCredentialsDto dto;

    @BeforeEach
    void setUp() {
        ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
        
        dto = new WhatsAppCredentialsDto();
        dto.setAccountSid("AC1234567890");
        dto.setAuthToken("token123");
        dto.setPhoneNumber("+1234567890");
    }

    @Test
    @DisplayName("Test valid DTO")
    void testValidDto() {
        Set<ConstraintViolation<WhatsAppCredentialsDto>> violations = validator.validate(dto);
        assertTrue(violations.isEmpty());
    }

    @Test
    @DisplayName("Test getters and setters")
    void testGettersAndSetters() {
        assertEquals("AC1234567890", dto.getAccountSid());
        assertEquals("token123", dto.getAuthToken());
        assertEquals("+1234567890", dto.getPhoneNumber());
    }
}

