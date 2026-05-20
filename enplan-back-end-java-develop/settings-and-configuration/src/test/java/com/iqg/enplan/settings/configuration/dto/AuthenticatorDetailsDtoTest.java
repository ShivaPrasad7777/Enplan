package com.iqg.enplan.settings.configuration.dto;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class AuthenticatorDetailsDtoTest {

    private AuthenticatorDetailsDto dto;

    @BeforeEach
    void setUp() {
        dto = new AuthenticatorDetailsDto();
    }

    @Test
    @DisplayName("Test default constructor")
    void testDefaultConstructor() {
        assertNotNull(dto);
        assertNull(dto.getAuthenticatorType());
        assertNull(dto.getTimeSyncTolerance());
        assertNull(dto.getMinimumDigitsRequired());
        assertEquals(6, dto.getOtpDigits()); // Default value
    }

    @Test
    @DisplayName("Test all-args constructor")
    void testAllArgsConstructor() {
        AuthenticatorDetailsDto dto = new AuthenticatorDetailsDto("Microsoft", 1, "8");
        
        assertEquals("Microsoft", dto.getAuthenticatorType());
        assertEquals(1, dto.getTimeSyncTolerance());
        assertEquals("8", dto.getMinimumDigitsRequired());
        assertEquals(8, dto.getOtpDigits());
    }

    @Test
    @DisplayName("Test getters and setters")
    void testGettersAndSetters() {
        dto.setAuthenticatorType("Google");
        dto.setTimeSyncTolerance(30);
        dto.setMinimumDigitsRequired("6");
        
        assertEquals("Google", dto.getAuthenticatorType());
        assertEquals(30, dto.getTimeSyncTolerance());
        assertEquals("6", dto.getMinimumDigitsRequired());
    }

    @Test
    @DisplayName("Test getOtpDigits() with valid string")
    void testGetOtpDigits_ValidString() {
        dto.setMinimumDigitsRequired("6");
        assertEquals(6, dto.getOtpDigits());

        dto.setMinimumDigitsRequired("7");
        assertEquals(7, dto.getOtpDigits());

        dto.setMinimumDigitsRequired("8");
        assertEquals(8, dto.getOtpDigits());
    }

    @Test
    @DisplayName("Test getOtpDigits() with null minimumDigitsRequired")
    void testGetOtpDigits_Null() {
        dto.setMinimumDigitsRequired(null);
        assertEquals(6, dto.getOtpDigits()); // Default value
    }

    @Test
    @DisplayName("Test getOtpDigits() with empty string")
    void testGetOtpDigits_EmptyString() {
        dto.setMinimumDigitsRequired("");
        assertEquals(6, dto.getOtpDigits()); // Default value
    }

    @Test
    @DisplayName("Test getOtpDigits() with invalid string")
    void testGetOtpDigits_InvalidString() {
        dto.setMinimumDigitsRequired("invalid");
        assertEquals(6, dto.getOtpDigits()); // Default value on NumberFormatException
    }

    @Test
    @DisplayName("Test setOtpDigits() with valid integer")
    void testSetOtpDigits_ValidInteger() {
        dto.setOtpDigits(6);
        assertEquals("6", dto.getMinimumDigitsRequired());
        assertEquals(6, dto.getOtpDigits());

        dto.setOtpDigits(7);
        assertEquals("7", dto.getMinimumDigitsRequired());
        assertEquals(7, dto.getOtpDigits());

        dto.setOtpDigits(8);
        assertEquals("8", dto.getMinimumDigitsRequired());
        assertEquals(8, dto.getOtpDigits());
    }

    @Test
    @DisplayName("Test setOtpDigits() with null")
    void testSetOtpDigits_Null() {
        dto.setMinimumDigitsRequired("6");
        dto.setOtpDigits(null);
        // When setOtpDigits(null) is called, minimumDigitsRequired is not changed
        // because the setter only sets it if otpDigits is not null
        assertEquals("6", dto.getMinimumDigitsRequired());
        assertEquals(6, dto.getOtpDigits());
    }

    @Test
    @DisplayName("Test equals and hashCode")
    void testEqualsAndHashCode() {
        AuthenticatorDetailsDto dto1 = new AuthenticatorDetailsDto("Google", 1, "6");
        AuthenticatorDetailsDto dto2 = new AuthenticatorDetailsDto("Google", 1, "6");
        AuthenticatorDetailsDto dto3 = new AuthenticatorDetailsDto("Microsoft", 1, "6");

        assertEquals(dto1, dto2);
        assertEquals(dto1.hashCode(), dto2.hashCode());
        assertNotEquals(dto1, dto3);
    }

    @Test
    @DisplayName("Test toString")
    void testToString() {
        dto.setAuthenticatorType("Google");
        String toString = dto.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("Google"));
    }
}

