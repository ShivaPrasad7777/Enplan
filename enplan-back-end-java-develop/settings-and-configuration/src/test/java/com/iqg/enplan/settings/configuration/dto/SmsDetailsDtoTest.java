package com.iqg.enplan.settings.configuration.dto;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class SmsDetailsDtoTest {

    private SmsDetailsDto dto;

    @BeforeEach
    void setUp() {
        dto = new SmsDetailsDto();
    }

    @Test
    @DisplayName("Test getters and setters")
    void testGettersAndSetters() {
        dto.setSmsGateway("Twilio");
        assertEquals("Twilio", dto.getSmsGateway());
    }

    @Test
    @DisplayName("Test allArgsConstructor")
    void testAllArgsConstructor() {
        SmsDetailsDto newDto = new SmsDetailsDto("Nexmo");
        assertEquals("Nexmo", newDto.getSmsGateway());
    }

    @Test
    @DisplayName("Test noArgsConstructor")
    void testNoArgsConstructor() {
        SmsDetailsDto newDto = new SmsDetailsDto();
        assertNotNull(newDto);
        assertNull(newDto.getSmsGateway());
    }

    @Test
    @DisplayName("Test Equals and hashCode")
    void testEqualsAndHashCode() {
        SmsDetailsDto dto1 = new SmsDetailsDto("Twilio");
        SmsDetailsDto dto2 = new SmsDetailsDto("Twilio");
        SmsDetailsDto dto3 = new SmsDetailsDto("Nexmo");

        assertEquals(dto1, dto2);
        assertEquals(dto1.hashCode(), dto2.hashCode());
        assertNotEquals(dto1, dto3);
    }

    @Test
    @DisplayName("Test ToString")
    void testToString() {
        dto.setSmsGateway("Twilio");
        String toString = dto.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("Twilio") || toString.contains("smsGateway"));
    }

    @Test
    @DisplayName("Test Null value")
    void testNullValue() {
        dto.setSmsGateway(null);
        assertNull(dto.getSmsGateway());
    }

    @Test
    @DisplayName("Test Different gateway values")
    void testDifferentGatewayValues() {
        String[] gateways = {"Twilio", "Nexmo", "MessageBird"};
        for (String gateway : gateways) {
            dto.setSmsGateway(gateway);
            assertEquals(gateway, dto.getSmsGateway());
        }
    }
}

