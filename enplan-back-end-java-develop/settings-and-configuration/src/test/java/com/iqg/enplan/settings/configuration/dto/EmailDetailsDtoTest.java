package com.iqg.enplan.settings.configuration.dto;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class EmailDetailsDtoTest {
    @Test
    @DisplayName("Test all constructors")
    void testConstructors() {
        EmailDetailsDto empty = new EmailDetailsDto();
        assertNull(empty.getEmailSubject());
        assertNull(empty.getEmailBody());

        EmailDetailsDto full = new EmailDetailsDto("Subj", "Msg");
        assertEquals("Subj", full.getEmailSubject());
        assertEquals("Msg", full.getEmailBody());
    }

    @Test
    @DisplayName("Test equals, hashCode, toString")
    void testEqualsHashCodeToString() {
        EmailDetailsDto dto1 = new EmailDetailsDto("b", "c");
        EmailDetailsDto dto2 = new EmailDetailsDto("b", "c");
        assertEquals(dto1, dto2);
        assertEquals(dto1.hashCode(), dto2.hashCode());
        assertTrue(dto1.toString().contains("b"));
    }

    private EmailDetailsDto dto;

    @BeforeEach
    void setUp() {
        dto = new EmailDetailsDto();
    }

    @Test
    @DisplayName("Test getters and setters")
    void testGettersAndSetters() {
        dto.setEmailSubject("Test Subject");
        dto.setEmailBody("Test Body");
        
        assertEquals("Test Subject", dto.getEmailSubject());
        assertEquals("Test Body", dto.getEmailBody());
    }
}

