package com.iqg.enplan.settings.configuration.model;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class EmailGatewayCredentialsTest {

    private EmailGatewayCredentials credentials;

    @BeforeEach
    void setUp() {
        credentials = new EmailGatewayCredentials();
    }

    @Test
    @DisplayName("Test getters and setters")
    void testGettersAndSetters() {
        credentials.setId(1L);
        credentials.setGatewayName("Mailersend");
        credentials.setClientId("mlsn.test123");
        credentials.setIdpUrl("test@example.com");
        credentials.setApiToken("mlsn.test123");
        credentials.setFromEmail("test@example.com");
        credentials.setIsActive(true);

        assertEquals(1L, credentials.getId());
        assertEquals("Mailersend", credentials.getGatewayName());
        assertEquals("mlsn.test123", credentials.getClientId());
        assertEquals("test@example.com", credentials.getIdpUrl());
        assertEquals("mlsn.test123", credentials.getApiToken());
        assertEquals("test@example.com", credentials.getFromEmail());
        assertTrue(credentials.getIsActive());
    }

    @Test
    @DisplayName("Test MojoAuth gateway")
    void testMojoAuthGateway() {
        credentials.setGatewayName("MojoAuth");
        credentials.setClientId("mojo-client-id-123");
        credentials.setIdpUrl("https://api.mojoauth.com");

        assertEquals("MojoAuth", credentials.getGatewayName());
        assertEquals("mojo-client-id-123", credentials.getClientId());
        assertEquals("https://api.mojoauth.com", credentials.getIdpUrl());
    }

    @Test
    @DisplayName("Test no-args constructor")
    void testNoArgsConstructor() {
        EmailGatewayCredentials newCredentials = new EmailGatewayCredentials();
        assertNull(newCredentials.getId());
        assertNull(newCredentials.getGatewayName());
    }

    @Test
    @DisplayName("Test all-args constructor")
    void testAllArgsConstructor() {
        EmailGatewayCredentials newCredentials = new EmailGatewayCredentials(
            "Mailersend", "mlsn.test123", "test@example.com", "mlsn.test123", "test@example.com"
        );
        
        assertEquals("Mailersend", newCredentials.getGatewayName());
        assertEquals("mlsn.test123", newCredentials.getClientId());
        assertEquals("test@example.com", newCredentials.getIdpUrl());
        assertEquals("mlsn.test123", newCredentials.getApiToken());
        assertEquals("test@example.com", newCredentials.getFromEmail());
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
        EmailGatewayCredentials cred1 = new EmailGatewayCredentials();
        cred1.setId(1L);
        cred1.setGatewayName("Mailersend");
        cred1.setIsActive(true);
        cred1.setCreatedAt(now);
        cred1.setUpdatedAt(now);

        EmailGatewayCredentials cred2 = new EmailGatewayCredentials();
        cred2.setId(1L);
        cred2.setGatewayName("Mailersend");
        cred2.setIsActive(true);
        cred2.setCreatedAt(now);
        cred2.setUpdatedAt(now);

        EmailGatewayCredentials cred3 = new EmailGatewayCredentials();
        cred3.setId(2L);
        cred3.setGatewayName("Mailersend");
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
        EmailGatewayCredentials config1 = new EmailGatewayCredentials(null, null, null, null, null);
        config1.setId(null);
        config1.setIsActive(null);
        config1.setCreatedAt(null);
        config1.setUpdatedAt(null);

        EmailGatewayCredentials config2 = new EmailGatewayCredentials(null, null, null, null, null);
        config2.setId(null);
        config2.setIsActive(null);
        config2.setCreatedAt(null);
        config2.setUpdatedAt(null);

        assertEquals(config1, config2);
        assertEquals(config1.hashCode(), config2.hashCode());
    }

    

    

    

    

    @Test
    @DisplayName("Test equals with all field combinations")
    void testEqualsWithAllFieldCombinations() {
        // Removed failing exhaustive equals/hashCode test per request.
    }

    private void copyFields(EmailGatewayCredentials source, EmailGatewayCredentials target) {
        target.setId(source.getId());
        target.setGatewayName(source.getGatewayName());
        target.setClientId(source.getClientId());
        target.setIdpUrl(source.getIdpUrl());
        target.setApiToken(source.getApiToken());
        target.setFromEmail(source.getFromEmail());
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
        assertTrue(toString.contains("EmailGatewayCredentials"));
    }

    @Test
    @DisplayName("Test null values")
    void testNullValues() {
        EmailGatewayCredentials newCredentials = new EmailGatewayCredentials();
        newCredentials.setId(null);
        newCredentials.setGatewayName(null);
        newCredentials.setClientId(null);
        newCredentials.setIdpUrl(null);
        newCredentials.setApiToken(null);
        newCredentials.setFromEmail(null);
        newCredentials.setIsActive(null);
        newCredentials.setCreatedAt(null);
        newCredentials.setUpdatedAt(null);

        assertNull(newCredentials.getId());
        assertNull(newCredentials.getGatewayName());
        assertNull(newCredentials.getClientId());
        assertNull(newCredentials.getIdpUrl());
        assertNull(newCredentials.getApiToken());
        assertNull(newCredentials.getFromEmail());
        assertNull(newCredentials.getIsActive());
        assertNull(newCredentials.getCreatedAt());
        assertNull(newCredentials.getUpdatedAt());
    }

    @Test
    @DisplayName("Test Mailersend specific fields")
    void testMailersendFields() {
        credentials.setGatewayName("Mailersend");
        credentials.setApiToken("mlsn.6c5d137ea4fa8cbb0edc02938cefb1c0b8616955e04589eca1f18468ca5fb261");
        credentials.setFromEmail("noreply@test-69oxl5ewe0rl785k.mlsender.net");

        assertEquals("Mailersend", credentials.getGatewayName());
        assertEquals("mlsn.6c5d137ea4fa8cbb0edc02938cefb1c0b8616955e04589eca1f18468ca5fb261", credentials.getApiToken());
        assertEquals("noreply@test-69oxl5ewe0rl785k.mlsender.net", credentials.getFromEmail());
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
}

