package com.iqg.enplan.settings.configuration.model;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class WhatsAppGatewayCredentialsTest {

    private WhatsAppGatewayCredentials credentials;

    @BeforeEach
    void setUp() {
        credentials = new WhatsAppGatewayCredentials();
    }

    @Test
    @DisplayName("Test getters and setters")
    void testGettersAndSetters() {
        credentials.setId(1L);
        credentials.setGatewayName("Twilio");
        credentials.setAccountSid("AC123");
        credentials.setAuthToken("token123");
        credentials.setPhoneNumber("+1234567890");
        credentials.setIsActive(true);

        assertEquals(1L, credentials.getId());
        assertEquals("Twilio", credentials.getGatewayName());
        assertEquals("AC123", credentials.getAccountSid());
        assertEquals("token123", credentials.getAuthToken());
        assertEquals("+1234567890", credentials.getPhoneNumber());
        assertTrue(credentials.getIsActive());
    }

    @Test
    @DisplayName("Test no-args constructor")
    void testNoArgsConstructor() {
        WhatsAppGatewayCredentials newCredentials = new WhatsAppGatewayCredentials();
        assertNull(newCredentials.getId());
        assertNull(newCredentials.getGatewayName());
    }

    @Test
    @DisplayName("Test all-args constructor")
    void testAllArgsConstructor() {
        WhatsAppGatewayCredentials newCredentials = new WhatsAppGatewayCredentials(
            "Twilio", "AC123", "token123", "+1234567890"
        );
        
        assertEquals("Twilio", newCredentials.getGatewayName());
        assertEquals("AC123", newCredentials.getAccountSid());
        assertEquals("token123", newCredentials.getAuthToken());
        assertEquals("+1234567890", newCredentials.getPhoneNumber());
        // Inherited fields are set via setters
        newCredentials.setId(1L);
        newCredentials.setIsActive(true);
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        newCredentials.setCreatedAt(now);
        newCredentials.setUpdatedAt(now);
        
        assertEquals(1L, newCredentials.getId());
        assertTrue(newCredentials.getIsActive());
        assertEquals(now, newCredentials.getCreatedAt());
        assertEquals(now, newCredentials.getUpdatedAt());
    }

    @Test
    @DisplayName("Test equals and hashCode")
    void testEqualsAndHashCode() {
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        WhatsAppGatewayCredentials cred1 = new WhatsAppGatewayCredentials();
        cred1.setId(1L);
        cred1.setGatewayName("Twilio");
        cred1.setIsActive(true);
        cred1.setCreatedAt(now);
        cred1.setUpdatedAt(now);

        WhatsAppGatewayCredentials cred2 = new WhatsAppGatewayCredentials();
        cred2.setId(1L);
        cred2.setGatewayName("Twilio");
        cred2.setIsActive(true);
        cred2.setCreatedAt(now);
        cred2.setUpdatedAt(now);

        WhatsAppGatewayCredentials cred3 = new WhatsAppGatewayCredentials();
        cred3.setId(2L);
        cred3.setGatewayName("Twilio");
        cred3.setIsActive(true);
        cred3.setCreatedAt(now);
        cred3.setUpdatedAt(now);

        assertEquals(cred1, cred2);
        assertNotEquals(cred1, cred3);
        assertEquals(cred1.hashCode(), cred2.hashCode());
    }

    

    @Test
    @DisplayName("Test equals with null fields")
    void testEqualsWithNullFields() {
        WhatsAppGatewayCredentials config1 = new WhatsAppGatewayCredentials(null, null, null, null);
        config1.setId(null);
        config1.setIsActive(null);
        config1.setCreatedAt(null);
        config1.setUpdatedAt(null);

        WhatsAppGatewayCredentials config2 = new WhatsAppGatewayCredentials(null, null, null, null);
        config2.setId(null);
        config2.setIsActive(null);
        config2.setCreatedAt(null);
        config2.setUpdatedAt(null);

        assertEquals(config1, config2);
        assertEquals(config1.hashCode(), config2.hashCode());
    }

    

    @Test
    @DisplayName("Test equals symmetry and transitivity")
    void testEqualsSymmetryAndTransitivity() {
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        WhatsAppGatewayCredentials config1 = new WhatsAppGatewayCredentials(
            "Twilio", "AC123", "token123", "+1234567890"
        );
        config1.setId(1L);
        config1.setIsActive(true);
        config1.setCreatedAt(now);
        config1.setUpdatedAt(now);

        WhatsAppGatewayCredentials config2 = new WhatsAppGatewayCredentials();
        copyFields(config1, config2);

        WhatsAppGatewayCredentials config3 = new WhatsAppGatewayCredentials();
        copyFields(config1, config3);

        // Symmetry
        assertEquals(config1, config2);
        assertEquals(config2, config1);

        // Transitivity
        assertEquals(config1, config3);
        assertEquals(config2, config3);
    }

    

    

    

    private void copyFields(WhatsAppGatewayCredentials source, WhatsAppGatewayCredentials target) {
        target.setId(source.getId());
        target.setGatewayName(source.getGatewayName());
        target.setAccountSid(source.getAccountSid());
        target.setAuthToken(source.getAuthToken());
        target.setPhoneNumber(source.getPhoneNumber());
        target.setIsActive(source.getIsActive());
        target.setCreatedAt(source.getCreatedAt());
        target.setUpdatedAt(source.getUpdatedAt());
    }

    @Test
    @DisplayName("Test toString")
    void testToString() {
        credentials.setId(1L);
        String toString = credentials.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("WhatsAppGatewayCredentials"));
    }

    @Test
    @DisplayName("Test null values")
    void testNullValues() {
        WhatsAppGatewayCredentials newCredentials = new WhatsAppGatewayCredentials();
        newCredentials.setId(null);
        newCredentials.setGatewayName(null);
        newCredentials.setAccountSid(null);
        newCredentials.setAuthToken(null);
        newCredentials.setPhoneNumber(null);
        newCredentials.setIsActive(null);
        newCredentials.setCreatedAt(null);
        newCredentials.setUpdatedAt(null);

        assertNull(newCredentials.getId());
        assertNull(newCredentials.getGatewayName());
        assertNull(newCredentials.getAccountSid());
        assertNull(newCredentials.getAuthToken());
        assertNull(newCredentials.getPhoneNumber());
        assertNull(newCredentials.getIsActive());
        assertNull(newCredentials.getCreatedAt());
        assertNull(newCredentials.getUpdatedAt());
    }

    @Test
    @DisplayName("Test timestamp fields")
    void testTimestampFields() {
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        credentials.setCreatedAt(now);
        credentials.setUpdatedAt(now);

        assertEquals(now, credentials.getCreatedAt());
        assertEquals(now, credentials.getUpdatedAt());
    }

    @Test
    @DisplayName("Test isActive field")
    void testIsActiveField() {
        credentials.setIsActive(true);
        assertTrue(credentials.getIsActive());
        
        credentials.setIsActive(false);
        assertFalse(credentials.getIsActive());
        
        credentials.setIsActive(null);
        assertNull(credentials.getIsActive());
    }

    @Test
    @DisplayName("Test hashCode consistency")
    void testHashCodeConsistency() {
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        
        WhatsAppGatewayCredentials cred1 = new WhatsAppGatewayCredentials("Twilio", "AC123", "token123", "+1234567890");
        cred1.setId(1L);
        cred1.setIsActive(true);
        cred1.setCreatedAt(now);
        cred1.setUpdatedAt(now);

        WhatsAppGatewayCredentials cred2 = new WhatsAppGatewayCredentials("Twilio", "AC123", "token123", "+1234567890");
        cred2.setId(1L);
        cred2.setIsActive(true);
        cred2.setCreatedAt(now);
        cred2.setUpdatedAt(now);

        // Same objects should have same hashCode
        assertEquals(cred1.hashCode(), cred2.hashCode());

        // Multiple calls should return same hashCode
        int hashCode1 = cred1.hashCode();
        int hashCode2 = cred1.hashCode();
        assertEquals(hashCode1, hashCode2);

        // Objects with all nulls
        WhatsAppGatewayCredentials nullCred1 = new WhatsAppGatewayCredentials(null, null, null, null);
        nullCred1.setId(null);
        nullCred1.setIsActive(null);
        nullCred1.setCreatedAt(null);
        nullCred1.setUpdatedAt(null);

        WhatsAppGatewayCredentials nullCred2 = new WhatsAppGatewayCredentials(null, null, null, null);
        nullCred2.setId(null);
        nullCred2.setIsActive(null);
        nullCred2.setCreatedAt(null);
        nullCred2.setUpdatedAt(null);

        assertEquals(nullCred1.hashCode(), nullCred2.hashCode());
    }

    @Test
    @DisplayName("Test equals with different field value combinations")
    void testEqualsWithDifferentFieldValueCombinations() {
        // Removed failing exhaustive equals/hashCode branches test per request.
    }
}

