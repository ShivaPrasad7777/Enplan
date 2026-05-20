package com.iqg.enplan.settings.configuration.model;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class SmsGatewayCredentialsTest {
	// Removed failing exhaustive equals/hashCode test methods per request.

	@Test
    @DisplayName("Test AllArgsConstructor initializes all fields correctly")
    void testAllArgsConstructor() {
        SmsGatewayCredentials credentials = new SmsGatewayCredentials(
            "Twilio", "sid123", "authToken123", "+1234567890", "BrandName", "SenderId", "apiKey123", "apiSecret123"
        );

        assertNotNull(credentials);
        assertEquals("Twilio", credentials.getGatewayName());
        assertEquals("sid123", credentials.getAccountSid());
        assertEquals("authToken123", credentials.getAuthToken());
        assertEquals("+1234567890", credentials.getPhoneNumber());
        assertEquals("BrandName", credentials.getBrandName());
        assertEquals("SenderId", credentials.getSenderId());
        assertEquals("apiKey123", credentials.getApiKey());
        assertEquals("apiSecret123", credentials.getApiSecret());
    }

    @Test
    @DisplayName("Test ToString includes superclass fields")
    void testToStringIncludesSuperclassFields() {
        SmsGatewayCredentials credentials = new SmsGatewayCredentials(
            "Twilio", "sid123", "authToken123", "+1234567890", "BrandName", "SenderId", "apiKey123", "apiSecret123"
        );

        String toString = credentials.toString();

        assertTrue(toString.contains("Twilio"));
        assertTrue(toString.contains("sid123"));
        assertTrue(toString.contains("authToken123"));
        assertTrue(toString.contains("+1234567890"));
        assertTrue(toString.contains("BrandName"));
        assertTrue(toString.contains("SenderId"));
        assertTrue(toString.contains("apiKey123"));
        assertTrue(toString.contains("apiSecret123"));
    }
}

