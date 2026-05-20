package com.iqg.enplan.settings.configuration.model;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class SsoConfigTest {

    private SsoConfig config;

    @BeforeEach
    void setUp() {
        config = new SsoConfig();
    }

    @Test
    @DisplayName("Test getters and setters")
    void testGettersAndSetters() {
        config.setConfigId(1L);
        config.setProviderId(1L);
        config.setAuthProtocol("oauth2");
        config.setClientId("client-id");
        config.setClientSecret("client-secret");
        config.setIdpUrl("https://login.microsoftonline.com/tenant");

        assertEquals(1L, config.getConfigId());
        assertEquals(1L, config.getProviderId());
        assertEquals("oauth2", config.getAuthProtocol());
        assertEquals("client-id", config.getClientId());
        assertEquals("client-secret", config.getClientSecret());
        assertEquals("https://login.microsoftonline.com/tenant", config.getIdpUrl());
    }

    @Test
    @DisplayName("Test all fields")
    void testAllFields() {
        config.setCertificate("certificate-data");
        config.setRedirectUrl("https://example.com/callback");
        config.setTenantId("tenant-123");

        assertEquals("certificate-data", config.getCertificate());
        assertEquals("https://example.com/callback", config.getRedirectUrl());
        assertEquals("tenant-123", config.getTenantId());
    }

    @Test
    @DisplayName("Test no-args constructor")
    void testNoArgsConstructor() {
        SsoConfig newConfig = new SsoConfig();
        assertNull(newConfig.getConfigId());
        assertNull(newConfig.getProviderId());
        assertNull(newConfig.getAuthProtocol());
    }

    @Test
    @DisplayName("Test all-args constructor")
    void testAllArgsConstructor() {
        SsoConfig newConfig = new SsoConfig(
            2L, "client-2", "secret-2", 
            "https://idp.example.com", "cert-2", 
            "https://callback.com", "tenant-2", "saml2"
        );
        
        assertEquals(2L, newConfig.getProviderId());
        assertEquals("client-2", newConfig.getClientId());
        assertEquals("secret-2", newConfig.getClientSecret());
        assertEquals("https://idp.example.com", newConfig.getIdpUrl());
        assertEquals("cert-2", newConfig.getCertificate());
        assertEquals("https://callback.com", newConfig.getRedirectUrl());
        assertEquals("tenant-2", newConfig.getTenantId());
        assertEquals("saml2", newConfig.getAuthProtocol());
        // Inherited fields are set via setters
        newConfig.setConfigId(2L);
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        newConfig.setCreatedAt(now);
        newConfig.setUpdatedAt(now);
        
        assertEquals(2L, newConfig.getConfigId());
        assertEquals(now, newConfig.getCreatedAt());
        assertEquals(now, newConfig.getUpdatedAt());
    }
    
    @Test
    @DisplayName("Test all-args constructor with null values")
    void testAllArgsConstructorWithNullValues() {
        SsoConfig newConfig = new SsoConfig(
            null, null, null, 
            null, null, 
            null, null, null
        );
        
        assertNull(newConfig.getProviderId());
        assertNull(newConfig.getClientId());
        assertNull(newConfig.getClientSecret());
        assertNull(newConfig.getIdpUrl());
        assertNull(newConfig.getCertificate());
        assertNull(newConfig.getRedirectUrl());
        assertNull(newConfig.getTenantId());
        assertNull(newConfig.getAuthProtocol());
    }

    @Test
    @DisplayName("Test equals and hashCode")
    void testEqualsAndHashCode() {
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        SsoConfig config1 = new SsoConfig();
        config1.setConfigId(1L);
        config1.setProviderId(1L);
        config1.setClientId("client-id");
        config1.setClientSecret("secret");
        config1.setIdpUrl("https://idp.example.com");
        config1.setCertificate("cert");
        config1.setRedirectUrl("https://callback.com");
        config1.setTenantId("tenant-123");
        config1.setAuthProtocol("oauth2");
        config1.setCreatedAt(now);
        config1.setUpdatedAt(now);

        SsoConfig config2 = new SsoConfig();
        config2.setConfigId(1L);
        config2.setProviderId(1L);
        config2.setClientId("client-id");
        config2.setClientSecret("secret");
        config2.setIdpUrl("https://idp.example.com");
        config2.setCertificate("cert");
        config2.setRedirectUrl("https://callback.com");
        config2.setTenantId("tenant-123");
        config2.setAuthProtocol("oauth2");
        config2.setCreatedAt(now);
        config2.setUpdatedAt(now);

        SsoConfig config3 = new SsoConfig();
        config3.setConfigId(2L);
        config3.setProviderId(1L);
        config3.setClientId("client-id");
        config3.setClientSecret("secret");
        config3.setIdpUrl("https://idp.example.com");
        config3.setCertificate("cert");
        config3.setRedirectUrl("https://callback.com");
        config3.setTenantId("tenant-123");
        config3.setAuthProtocol("oauth2");
        config3.setCreatedAt(now);
        config3.setUpdatedAt(now);

        // Test equal objects
        assertEquals(config1, config2);
        assertEquals(config1.hashCode(), config2.hashCode());
        
        // Test different configId
        assertNotEquals(config1, config3);
        
        // Test same object reference
        assertEquals(config1, config1);
        
        // Test with null
        assertNotEquals(config1, null);
        
        // Test with different class
        assertNotEquals(config1, "not a SsoConfig");
        
        // Test hashCode consistency
        assertEquals(config1.hashCode(), config1.hashCode());
    }
    
    @Test
    @DisplayName("Test equals with different providerId")
    void testEqualsWithDifferentProviderId() {
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        SsoConfig config1 = new SsoConfig();
        config1.setConfigId(1L);
        config1.setProviderId(1L);
        config1.setClientId("client-id");
        config1.setCreatedAt(now);
        config1.setUpdatedAt(now);

        SsoConfig config2 = new SsoConfig();
        config2.setConfigId(1L);
        config2.setProviderId(2L);
        config2.setClientId("client-id");
        config2.setCreatedAt(now);
        config2.setUpdatedAt(now);

        assertNotEquals(config1, config2);
    }
    
    @Test
    @DisplayName("Test equals with different clientId")
    void testEqualsWithDifferentClientId() {
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        SsoConfig config1 = new SsoConfig();
        config1.setConfigId(1L);
        config1.setProviderId(1L);
        config1.setClientId("client-id-1");
        config1.setCreatedAt(now);
        config1.setUpdatedAt(now);

        SsoConfig config2 = new SsoConfig();
        config2.setConfigId(1L);
        config2.setProviderId(1L);
        config2.setClientId("client-id-2");
        config2.setCreatedAt(now);
        config2.setUpdatedAt(now);

        assertNotEquals(config1, config2);
    }
    
    @Test
    @DisplayName("Test equals with different clientSecret")
    void testEqualsWithDifferentClientSecret() {
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        SsoConfig config1 = new SsoConfig();
        config1.setConfigId(1L);
        config1.setProviderId(1L);
        config1.setClientSecret("secret-1");
        config1.setCreatedAt(now);
        config1.setUpdatedAt(now);

        SsoConfig config2 = new SsoConfig();
        config2.setConfigId(1L);
        config2.setProviderId(1L);
        config2.setClientSecret("secret-2");
        config2.setCreatedAt(now);
        config2.setUpdatedAt(now);

        assertNotEquals(config1, config2);
    }
    
    @Test
    @DisplayName("Test equals with different idpUrl")
    void testEqualsWithDifferentIdpUrl() {
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        SsoConfig config1 = new SsoConfig();
        config1.setConfigId(1L);
        config1.setProviderId(1L);
        config1.setIdpUrl("https://idp1.example.com");
        config1.setCreatedAt(now);
        config1.setUpdatedAt(now);

        SsoConfig config2 = new SsoConfig();
        config2.setConfigId(1L);
        config2.setProviderId(1L);
        config2.setIdpUrl("https://idp2.example.com");
        config2.setCreatedAt(now);
        config2.setUpdatedAt(now);

        assertNotEquals(config1, config2);
    }
    
    @Test
    @DisplayName("Test equals with different certificate")
    void testEqualsWithDifferentCertificate() {
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        SsoConfig config1 = new SsoConfig();
        config1.setConfigId(1L);
        config1.setProviderId(1L);
        config1.setCertificate("cert-1");
        config1.setCreatedAt(now);
        config1.setUpdatedAt(now);

        SsoConfig config2 = new SsoConfig();
        config2.setConfigId(1L);
        config2.setProviderId(1L);
        config2.setCertificate("cert-2");
        config2.setCreatedAt(now);
        config2.setUpdatedAt(now);

        assertNotEquals(config1, config2);
    }
    
    @Test
    @DisplayName("Test equals with different redirectUrl")
    void testEqualsWithDifferentRedirectUrl() {
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        SsoConfig config1 = new SsoConfig();
        config1.setConfigId(1L);
        config1.setProviderId(1L);
        config1.setRedirectUrl("https://callback1.com");
        config1.setCreatedAt(now);
        config1.setUpdatedAt(now);

        SsoConfig config2 = new SsoConfig();
        config2.setConfigId(1L);
        config2.setProviderId(1L);
        config2.setRedirectUrl("https://callback2.com");
        config2.setCreatedAt(now);
        config2.setUpdatedAt(now);

        assertNotEquals(config1, config2);
    }
    
    @Test
    @DisplayName("Test equals with different tenantId")
    void testEqualsWithDifferentTenantId() {
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        SsoConfig config1 = new SsoConfig();
        config1.setConfigId(1L);
        config1.setProviderId(1L);
        config1.setTenantId("tenant-1");
        config1.setCreatedAt(now);
        config1.setUpdatedAt(now);

        SsoConfig config2 = new SsoConfig();
        config2.setConfigId(1L);
        config2.setProviderId(1L);
        config2.setTenantId("tenant-2");
        config2.setCreatedAt(now);
        config2.setUpdatedAt(now);

        assertNotEquals(config1, config2);
    }
    
    @Test
    @DisplayName("Test equals with different authProtocol")
    void testEqualsWithDifferentAuthProtocol() {
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        SsoConfig config1 = new SsoConfig();
        config1.setConfigId(1L);
        config1.setProviderId(1L);
        config1.setAuthProtocol("oauth2");
        config1.setCreatedAt(now);
        config1.setUpdatedAt(now);

        SsoConfig config2 = new SsoConfig();
        config2.setConfigId(1L);
        config2.setProviderId(1L);
        config2.setAuthProtocol("saml2");
        config2.setCreatedAt(now);
        config2.setUpdatedAt(now);

        assertNotEquals(config1, config2);
    }
    
    @Test
    @DisplayName("Test equals with different createdAt")
    void testEqualsWithDifferentCreatedAt() {
        java.time.LocalDateTime now1 = java.time.LocalDateTime.now();
        java.time.LocalDateTime now2 = now1.plusSeconds(1);
        SsoConfig config1 = new SsoConfig();
        config1.setConfigId(1L);
        config1.setProviderId(1L);
        config1.setCreatedAt(now1);
        config1.setUpdatedAt(now1);

        SsoConfig config2 = new SsoConfig();
        config2.setConfigId(1L);
        config2.setProviderId(1L);
        config2.setCreatedAt(now2);
        config2.setUpdatedAt(now1);

        assertNotEquals(config1, config2);
    }
    
    @Test
    @DisplayName("Test equals with different updatedAt")
    void testEqualsWithDifferentUpdatedAt() {
        java.time.LocalDateTime now1 = java.time.LocalDateTime.now();
        java.time.LocalDateTime now2 = now1.plusSeconds(1);
        SsoConfig config1 = new SsoConfig();
        config1.setConfigId(1L);
        config1.setProviderId(1L);
        config1.setCreatedAt(now1);
        config1.setUpdatedAt(now1);

        SsoConfig config2 = new SsoConfig();
        config2.setConfigId(1L);
        config2.setProviderId(1L);
        config2.setCreatedAt(now1);
        config2.setUpdatedAt(now2);

        assertNotEquals(config1, config2);
    }
    
    @Test
    @DisplayName("Test equals with null values")
    void testEqualsWithNullValues() {
        SsoConfig config1 = new SsoConfig();
        config1.setConfigId(null);
        config1.setProviderId(null);
        config1.setClientId(null);
        config1.setClientSecret(null);
        config1.setIdpUrl(null);
        config1.setCertificate(null);
        config1.setRedirectUrl(null);
        config1.setTenantId(null);
        config1.setAuthProtocol(null);
        config1.setCreatedAt(null);
        config1.setUpdatedAt(null);

        SsoConfig config2 = new SsoConfig();
        config2.setConfigId(null);
        config2.setProviderId(null);
        config2.setClientId(null);
        config2.setClientSecret(null);
        config2.setIdpUrl(null);
        config2.setCertificate(null);
        config2.setRedirectUrl(null);
        config2.setTenantId(null);
        config2.setAuthProtocol(null);
        config2.setCreatedAt(null);
        config2.setUpdatedAt(null);

        assertEquals(config1, config2);
        assertEquals(config1.hashCode(), config2.hashCode());
    }
    
    @Test
    @DisplayName("Test equals with mixed null and non-null values")
    void testEqualsWithMixedNullAndNonNullValues() {
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        SsoConfig config1 = new SsoConfig();
        config1.setConfigId(1L);
        config1.setProviderId(1L);
        config1.setClientId(null);
        config1.setClientSecret("secret");
        config1.setIdpUrl("https://idp.example.com");
        config1.setCertificate(null);
        config1.setRedirectUrl("https://callback.com");
        config1.setTenantId(null);
        config1.setAuthProtocol("oauth2");
        config1.setCreatedAt(now);
        config1.setUpdatedAt(now);

        SsoConfig config2 = new SsoConfig();
        config2.setConfigId(1L);
        config2.setProviderId(1L);
        config2.setClientId(null);
        config2.setClientSecret("secret");
        config2.setIdpUrl("https://idp.example.com");
        config2.setCertificate(null);
        config2.setRedirectUrl("https://callback.com");
        config2.setTenantId(null);
        config2.setAuthProtocol("oauth2");
        config2.setCreatedAt(now);
        config2.setUpdatedAt(now);

        assertEquals(config1, config2);
        assertEquals(config1.hashCode(), config2.hashCode());
        
        // Test with one null field different
        SsoConfig config3 = new SsoConfig();
        config3.setConfigId(1L);
        config3.setProviderId(1L);
        config3.setClientId("not-null");
        config3.setClientSecret("secret");
        config3.setIdpUrl("https://idp.example.com");
        config3.setCertificate(null);
        config3.setRedirectUrl("https://callback.com");
        config3.setTenantId(null);
        config3.setAuthProtocol("oauth2");
        config3.setCreatedAt(now);
        config3.setUpdatedAt(now);

        assertNotEquals(config1, config3);
    }
    
    @Test
    @DisplayName("Test equals with null vs non-null providerId")
    void testEqualsWithNullVsNonNullProviderId() {
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        SsoConfig config1 = new SsoConfig();
        config1.setConfigId(1L);
        config1.setProviderId(null);
        config1.setCreatedAt(now);
        config1.setUpdatedAt(now);

        SsoConfig config2 = new SsoConfig();
        config2.setConfigId(1L);
        config2.setProviderId(1L);
        config2.setCreatedAt(now);
        config2.setUpdatedAt(now);

        assertNotEquals(config1, config2);
    }
    
    @Test
    @DisplayName("Test equals with null vs non-null clientId")
    void testEqualsWithNullVsNonNullClientId() {
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        SsoConfig config1 = new SsoConfig();
        config1.setConfigId(1L);
        config1.setProviderId(1L);
        config1.setClientId(null);
        config1.setCreatedAt(now);
        config1.setUpdatedAt(now);

        SsoConfig config2 = new SsoConfig();
        config2.setConfigId(1L);
        config2.setProviderId(1L);
        config2.setClientId("client-id");
        config2.setCreatedAt(now);
        config2.setUpdatedAt(now);

        assertNotEquals(config1, config2);
    }
    
    @Test
    @DisplayName("Test equals with null vs non-null clientSecret")
    void testEqualsWithNullVsNonNullClientSecret() {
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        SsoConfig config1 = new SsoConfig();
        config1.setConfigId(1L);
        config1.setProviderId(1L);
        config1.setClientSecret(null);
        config1.setCreatedAt(now);
        config1.setUpdatedAt(now);

        SsoConfig config2 = new SsoConfig();
        config2.setConfigId(1L);
        config2.setProviderId(1L);
        config2.setClientSecret("secret");
        config2.setCreatedAt(now);
        config2.setUpdatedAt(now);

        assertNotEquals(config1, config2);
    }
    
    @Test
    @DisplayName("Test equals with null vs non-null idpUrl")
    void testEqualsWithNullVsNonNullIdpUrl() {
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        SsoConfig config1 = new SsoConfig();
        config1.setConfigId(1L);
        config1.setProviderId(1L);
        config1.setIdpUrl(null);
        config1.setCreatedAt(now);
        config1.setUpdatedAt(now);

        SsoConfig config2 = new SsoConfig();
        config2.setConfigId(1L);
        config2.setProviderId(1L);
        config2.setIdpUrl("https://idp.example.com");
        config2.setCreatedAt(now);
        config2.setUpdatedAt(now);

        assertNotEquals(config1, config2);
    }
    
    @Test
    @DisplayName("Test equals with null vs non-null certificate")
    void testEqualsWithNullVsNonNullCertificate() {
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        SsoConfig config1 = new SsoConfig();
        config1.setConfigId(1L);
        config1.setProviderId(1L);
        config1.setCertificate(null);
        config1.setCreatedAt(now);
        config1.setUpdatedAt(now);

        SsoConfig config2 = new SsoConfig();
        config2.setConfigId(1L);
        config2.setProviderId(1L);
        config2.setCertificate("cert");
        config2.setCreatedAt(now);
        config2.setUpdatedAt(now);

        assertNotEquals(config1, config2);
    }
    
    @Test
    @DisplayName("Test equals with null vs non-null redirectUrl")
    void testEqualsWithNullVsNonNullRedirectUrl() {
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        SsoConfig config1 = new SsoConfig();
        config1.setConfigId(1L);
        config1.setProviderId(1L);
        config1.setRedirectUrl(null);
        config1.setCreatedAt(now);
        config1.setUpdatedAt(now);

        SsoConfig config2 = new SsoConfig();
        config2.setConfigId(1L);
        config2.setProviderId(1L);
        config2.setRedirectUrl("https://callback.com");
        config2.setCreatedAt(now);
        config2.setUpdatedAt(now);

        assertNotEquals(config1, config2);
    }
    
    @Test
    @DisplayName("Test equals with null vs non-null tenantId")
    void testEqualsWithNullVsNonNullTenantId() {
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        SsoConfig config1 = new SsoConfig();
        config1.setConfigId(1L);
        config1.setProviderId(1L);
        config1.setTenantId(null);
        config1.setCreatedAt(now);
        config1.setUpdatedAt(now);

        SsoConfig config2 = new SsoConfig();
        config2.setConfigId(1L);
        config2.setProviderId(1L);
        config2.setTenantId("tenant-123");
        config2.setCreatedAt(now);
        config2.setUpdatedAt(now);

        assertNotEquals(config1, config2);
    }
    
    @Test
    @DisplayName("Test equals with null vs non-null authProtocol")
    void testEqualsWithNullVsNonNullAuthProtocol() {
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        SsoConfig config1 = new SsoConfig();
        config1.setConfigId(1L);
        config1.setProviderId(1L);
        config1.setAuthProtocol(null);
        config1.setCreatedAt(now);
        config1.setUpdatedAt(now);

        SsoConfig config2 = new SsoConfig();
        config2.setConfigId(1L);
        config2.setProviderId(1L);
        config2.setAuthProtocol("oauth2");
        config2.setCreatedAt(now);
        config2.setUpdatedAt(now);

        assertNotEquals(config1, config2);
    }
    
    @Test
    @DisplayName("Test equals with null vs non-null configId")
    void testEqualsWithNullVsNonNullConfigId() {
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        SsoConfig config1 = new SsoConfig();
        config1.setConfigId(null);
        config1.setProviderId(1L);
        config1.setCreatedAt(now);
        config1.setUpdatedAt(now);

        SsoConfig config2 = new SsoConfig();
        config2.setConfigId(1L);
        config2.setProviderId(1L);
        config2.setCreatedAt(now);
        config2.setUpdatedAt(now);

        assertNotEquals(config1, config2);
    }
    
    @Test
    @DisplayName("Test equals with null vs non-null createdAt")
    void testEqualsWithNullVsNonNullCreatedAt() {
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        SsoConfig config1 = new SsoConfig();
        config1.setConfigId(1L);
        config1.setProviderId(1L);
        config1.setCreatedAt(null);
        config1.setUpdatedAt(now);

        SsoConfig config2 = new SsoConfig();
        config2.setConfigId(1L);
        config2.setProviderId(1L);
        config2.setCreatedAt(now);
        config2.setUpdatedAt(now);

        assertNotEquals(config1, config2);
    }
    
    @Test
    @DisplayName("Test equals with null vs non-null updatedAt")
    void testEqualsWithNullVsNonNullUpdatedAt() {
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        SsoConfig config1 = new SsoConfig();
        config1.setConfigId(1L);
        config1.setProviderId(1L);
        config1.setCreatedAt(now);
        config1.setUpdatedAt(null);

        SsoConfig config2 = new SsoConfig();
        config2.setConfigId(1L);
        config2.setProviderId(1L);
        config2.setCreatedAt(now);
        config2.setUpdatedAt(now);

        assertNotEquals(config1, config2);
    }

    @Test
    @DisplayName("Test toString")
    void testToString() {
        config.setConfigId(1L);
        config.setProviderId(1L);
        config.setClientId("client-id");
        config.setClientSecret("secret");
        config.setIdpUrl("https://idp.example.com");
        config.setCertificate("cert");
        config.setRedirectUrl("https://callback.com");
        config.setTenantId("tenant-123");
        config.setAuthProtocol("oauth2");
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        config.setCreatedAt(now);
        config.setUpdatedAt(now);
        
        String toString = config.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("SsoConfig"));
        assertTrue(toString.contains("providerId=1"));
        assertTrue(toString.contains("clientId=client-id"));
        assertTrue(toString.contains("idpUrl=https://idp.example.com"));
    }
    
    @Test
    @DisplayName("Test toString with null values")
    void testToStringWithNullValues() {
        SsoConfig newConfig = new SsoConfig();
        String toString = newConfig.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("SsoConfig"));
    }

    @Test
    @DisplayName("Test null values")
    void testNullValues() {
        SsoConfig newConfig = new SsoConfig();
        newConfig.setConfigId(null);
        newConfig.setProviderId(null);
        newConfig.setClientId(null);
        newConfig.setClientSecret(null);
        newConfig.setIdpUrl(null);
        newConfig.setCertificate(null);
        newConfig.setRedirectUrl(null);
        newConfig.setTenantId(null);
        newConfig.setAuthProtocol(null);
        newConfig.setCreatedAt(null);
        newConfig.setUpdatedAt(null);

        assertNull(newConfig.getConfigId());
        assertNull(newConfig.getProviderId());
        assertNull(newConfig.getClientId());
        assertNull(newConfig.getClientSecret());
        assertNull(newConfig.getIdpUrl());
        assertNull(newConfig.getCertificate());
        assertNull(newConfig.getRedirectUrl());
        assertNull(newConfig.getTenantId());
        assertNull(newConfig.getAuthProtocol());
        assertNull(newConfig.getCreatedAt());
        assertNull(newConfig.getUpdatedAt());
    }

    @Test
    @DisplayName("Test timestamp fields")
    void testTimestampFields() {
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        config.setCreatedAt(now);
        config.setUpdatedAt(now);

        assertEquals(now, config.getCreatedAt());
        assertEquals(now, config.getUpdatedAt());
    }

    // --- Tests for SamlResponse model to improve coverage ---
    @Test
    @DisplayName("SamlResponse - getters and setters")
    void testSamlResponseGettersAndSetters() {
        SamlResponse resp = new SamlResponse();
        resp.setResponseId(10L);
        resp.setResponseData("<saml>data</saml>");

        assertEquals(10L, resp.getResponseId());
        assertEquals("<saml>data</saml>", resp.getResponseData());
    }

    @Test
    @DisplayName("SamlResponse - all args constructor and toString")
    void testSamlResponseAllArgsAndToString() {
        SamlResponse resp = new SamlResponse(5L, "payload");

        assertEquals(5L, resp.getResponseId());
        assertEquals("payload", resp.getResponseData());

        String s = resp.toString();
        assertNotNull(s);
        assertTrue(s.contains("SamlResponse"));
        assertTrue(s.contains("responseData=payload") || s.contains("payload"));
    }

    @Test
    @DisplayName("SamlResponse - equals and hashCode and edge cases")
    void testSamlResponseEqualsHashCodeAndEdgeCases() {
        SamlResponse a = new SamlResponse(1L, "d1");
        SamlResponse b = new SamlResponse(1L, "d1");
        SamlResponse c = new SamlResponse(2L, "d1");
        SamlResponse d = new SamlResponse(1L, "d2");

        assertEquals(a, b);
        assertEquals(a.hashCode(), b.hashCode());

        assertNotEquals(a, c);
        assertNotEquals(a, d);

        // same reference
        assertEquals(a, a);

        // null and different type
        assertNotEquals(a, null);
        assertNotEquals(a, "not a saml");

        // null fields
        SamlResponse n1 = new SamlResponse(null, null);
        SamlResponse n2 = new SamlResponse(null, null);
        assertEquals(n1, n2);
        assertEquals(n1.hashCode(), n2.hashCode());
    }

    @Test
    @DisplayName("SamlResponse - empty and whitespace payloads")
    void testSamlResponseEmptyAndWhitespace() {
        SamlResponse e1 = new SamlResponse(3L, "");
        SamlResponse e2 = new SamlResponse(3L, "   ");

        assertEquals("", e1.getResponseData());
        assertEquals("   ", e2.getResponseData());
        assertNotEquals(e1, e2);
    }

    @Test
    @DisplayName("SamlResponse - canEqual and null vs non-null responseId branches")
    void testSamlResponseCanEqualAndNullIdBranches() {
        SamlResponse nullId = new SamlResponse(null, "x");
        SamlResponse withId = new SamlResponse(1L, "x");

        // null vs non-null id should be not equal
        assertNotEquals(nullId, withId);

        // anonymous subclass to trigger canEqual returning false
        SamlResponse subclass = new SamlResponse(1L, "x") { };
        SamlResponse plain = new SamlResponse(1L, "x");

        // Lombok-generated equals uses instanceof-based canEqual, so subclass and plain
        // instances with same field values are considered equal in both directions.
        assertEquals(subclass, plain);
        assertEquals(plain, subclass);
    }

    @Test
    @DisplayName("SamlResponse - null vs non-null responseData branches")
    void testSamlResponseNullResponseDataBranches() {
        SamlResponse nullData = new SamlResponse(7L, null);
        SamlResponse withData = new SamlResponse(7L, "v");

        // both directions should be not equal
        assertNotEquals(nullData, withData);
        assertNotEquals(withData, nullData);
    }
}

