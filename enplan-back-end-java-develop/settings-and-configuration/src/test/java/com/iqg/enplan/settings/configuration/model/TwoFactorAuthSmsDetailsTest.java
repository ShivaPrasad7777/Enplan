package com.iqg.enplan.settings.configuration.model;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class TwoFactorAuthSmsDetailsTest {

    private TwoFactorAuthSmsDetails details;
    private TwoFactorAuthConfig config;

    @BeforeEach
    void setUp() {
        details = new TwoFactorAuthSmsDetails();
        config = new TwoFactorAuthConfig();
        config.setId(1L);
    }

    @Test
    @DisplayName("Test TwoFactorAuthSmsDetails - Default Constructor")
    void testDefaultConstructor() {
        assertNotNull(details);
        assertNull(details.getConfigId());
    }

    @Test
    @DisplayName("Test TwoFactorAuthSmsDetails - Setters and Getters")
    void testSettersAndGetters() {
        details.setConfigId(1L);
        details.setTwoFactorAuthConfig(config);
        details.setSmsGateway("Twilio");

        assertEquals(1L, details.getConfigId());
        assertEquals(config, details.getTwoFactorAuthConfig());
        assertEquals("Twilio", details.getSmsGateway());
    }

    @Test
    @DisplayName("Test TwoFactorAuthSmsDetails - AllArgsConstructor")
    void testAllArgsConstructor() {
        TwoFactorAuthSmsDetails details = new TwoFactorAuthSmsDetails(
            1L, config, "Twilio"
        );

        assertEquals(1L, details.getConfigId());
        assertEquals(config, details.getTwoFactorAuthConfig());
        assertEquals("Twilio", details.getSmsGateway());
    }

    @Test
    @DisplayName("Test TwoFactorAuthSmsDetails - Null Values")
    void testNullValues() {
        details.setConfigId(null);
        details.setTwoFactorAuthConfig(null);
        details.setSmsGateway(null);

        assertNull(details.getConfigId());
        assertNull(details.getTwoFactorAuthConfig());
        assertNull(details.getSmsGateway());
    }

    @Test
    @DisplayName("Test TwoFactorAuthSmsDetails - Equals and HashCode")
    void testEqualsAndHashCode() {
        TwoFactorAuthSmsDetails details1 = new TwoFactorAuthSmsDetails();
        details1.setConfigId(1L);
        details1.setSmsGateway("Twilio");

        TwoFactorAuthSmsDetails details2 = new TwoFactorAuthSmsDetails();
        details2.setConfigId(1L);
        details2.setSmsGateway("Twilio");

        TwoFactorAuthSmsDetails details3 = new TwoFactorAuthSmsDetails();
        details3.setConfigId(2L);
        details3.setSmsGateway("Twilio");

        assertEquals(details1, details2);
        assertNotEquals(details1, details3);
        assertEquals(details1.hashCode(), details2.hashCode());
    }

    @Test
    @DisplayName("Test TwoFactorAuthSmsDetails - ToString")
    void testToString() {
        details.setConfigId(1L);
        details.setSmsGateway("Twilio");
        String toString = details.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("TwoFactorAuthSmsDetails"));
    }
}

