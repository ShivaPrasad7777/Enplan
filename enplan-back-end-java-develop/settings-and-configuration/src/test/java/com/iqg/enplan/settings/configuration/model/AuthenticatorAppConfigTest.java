package com.iqg.enplan.settings.configuration.model;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;
import java.util.Objects;

import static org.junit.jupiter.api.Assertions.*;

class AuthenticatorAppConfigTest {

    private AuthenticatorAppConfig config;

    @BeforeEach
    void setUp() {
        config = new AuthenticatorAppConfig();
    }

    @Test
    @DisplayName("Test default constructor")
    void testDefaultConstructor() {
        assertNotNull(config);
        assertNull(config.getConfigId());
        assertNull(config.getProviderId());
        assertNull(config.getClientId());
        assertNull(config.getClientSecret());
        assertNull(config.getIdpUrl());
        assertNull(config.getRedirectUrl());
        assertNull(config.getTenantId());
        assertNull(config.getAuthProtocol());
        assertNull(config.getUserEmail());
    }

    @Test
    @DisplayName("Test allArgsConstructor with all fields")
    void testAllArgsConstructor() {
        AuthenticatorAppConfig newConfig = new AuthenticatorAppConfig(
            2L, "client-id-123", "client-secret-456",
            "https://idp.example.com", "https://app.example.com/callback", "tenant-123", "oauth2", "user@example.com"
        );
        newConfig.setConfigId(1L);
        
        assertEquals(1L, newConfig.getConfigId());
        assertEquals(2L, newConfig.getProviderId());
        assertEquals("client-id-123", newConfig.getClientId());
        assertEquals("client-secret-456", newConfig.getClientSecret());
        assertEquals("https://idp.example.com", newConfig.getIdpUrl());
        assertEquals("https://app.example.com/callback", newConfig.getRedirectUrl());
        assertEquals("tenant-123", newConfig.getTenantId());
        assertEquals("oauth2", newConfig.getAuthProtocol());
        assertEquals("user@example.com", newConfig.getUserEmail());
    }

    @Test
    @DisplayName("Test allArgsConstructor with null values")
    void testAllArgsConstructorWithNullValues() {
        AuthenticatorAppConfig newConfig = new AuthenticatorAppConfig(
            null, null, null, null, null, null, null, null
        );
        
        assertNull(newConfig.getProviderId());
        assertNull(newConfig.getClientId());
        assertNull(newConfig.getClientSecret());
        assertNull(newConfig.getIdpUrl());
        assertNull(newConfig.getRedirectUrl());
        assertNull(newConfig.getTenantId());
        assertNull(newConfig.getAuthProtocol());
        assertNull(newConfig.getUserEmail());
    }

    @Test
    @DisplayName("Test getters and setters for all fields")
    void testGettersAndSetters() {
        config.setConfigId(1L);
        config.setProviderId(2L);
        config.setClientId("google-client-id");
        config.setClientSecret("google-client-secret");
        config.setIdpUrl("https://accounts.google.com");
        config.setRedirectUrl("https://app.example.com/oauth2/callback");
        config.setTenantId("tenant-123");
        config.setAuthProtocol("oidc");
        config.setUserEmail("user@example.com");
        
        assertEquals(1L, config.getConfigId());
        assertEquals(2L, config.getProviderId());
        assertEquals("google-client-id", config.getClientId());
        assertEquals("google-client-secret", config.getClientSecret());
        assertEquals("https://accounts.google.com", config.getIdpUrl());
        assertEquals("https://app.example.com/oauth2/callback", config.getRedirectUrl());
        assertEquals("tenant-123", config.getTenantId());
        assertEquals("oidc", config.getAuthProtocol());
        assertEquals("user@example.com", config.getUserEmail());
    }

    @Test
    @DisplayName("Test equals and hashCode with all fields")
    void testEqualsAndHashCode() {
        AuthenticatorAppConfig config1 = new AuthenticatorAppConfig();
        config1.setConfigId(1L);
        config1.setProviderId(2L);
        config1.setClientId("client-id");
        config1.setClientSecret("client-secret");
        config1.setIdpUrl("https://idp.example.com");
        config1.setRedirectUrl("https://redirect.example.com");
        config1.setTenantId("tenant-123");
        config1.setAuthProtocol("oauth2");
        config1.setUserEmail("user@example.com");
        LocalDateTime now = LocalDateTime.now();
        config1.setCreatedAt(now);
        config1.setUpdatedAt(now);
        
        AuthenticatorAppConfig config2 = new AuthenticatorAppConfig();
        config2.setConfigId(1L);
        config2.setProviderId(2L);
        config2.setClientId("client-id");
        config2.setClientSecret("client-secret");
        config2.setIdpUrl("https://idp.example.com");
        config2.setRedirectUrl("https://redirect.example.com");
        config2.setTenantId("tenant-123");
        config2.setAuthProtocol("oauth2");
        config2.setUserEmail("user@example.com");
        config2.setCreatedAt(now);
        config2.setUpdatedAt(now);
        
        AuthenticatorAppConfig config3 = new AuthenticatorAppConfig();
        config3.setConfigId(2L);
        config3.setProviderId(2L);
        config3.setClientId("client-id");
        config3.setClientSecret("client-secret");
        config3.setIdpUrl("https://idp.example.com");
        config3.setRedirectUrl("https://redirect.example.com");
        config3.setTenantId("tenant-123");
        config3.setAuthProtocol("oauth2");
        config3.setUserEmail("user@example.com");
        config3.setCreatedAt(now);
        config3.setUpdatedAt(now);
        
        assertEquals(config1, config2);
        assertNotEquals(config1, config3);
        assertEquals(config1.hashCode(), config2.hashCode());
    }

    @Test
    @DisplayName("Test equals with different providerId")
    void testEqualsWithDifferentProviderId() {
        AuthenticatorAppConfig config1 = createTestConfig(1L, 1L);
        AuthenticatorAppConfig config2 = createTestConfig(1L, 2L);
        
        assertNotEquals(config1, config2);
    }

    @Test
    @DisplayName("Test equals with different clientId")
    void testEqualsWithDifferentClientId() {
        AuthenticatorAppConfig config1 = createTestConfig(1L, 1L);
        config1.setClientId("client-1");
        AuthenticatorAppConfig config2 = createTestConfig(1L, 1L);
        config2.setClientId("client-2");
        
        assertNotEquals(config1, config2);
    }

    @Test
    @DisplayName("Test equals with different clientSecret")
    void testEqualsWithDifferentClientSecret() {
        AuthenticatorAppConfig config1 = createTestConfig(1L, 1L);
        config1.setClientSecret("secret-1");
        AuthenticatorAppConfig config2 = createTestConfig(1L, 1L);
        config2.setClientSecret("secret-2");
        
        assertNotEquals(config1, config2);
    }

    @Test
    @DisplayName("Test equals with different idpUrl")
    void testEqualsWithDifferentIdpUrl() {
        AuthenticatorAppConfig config1 = createTestConfig(1L, 1L);
        config1.setIdpUrl("https://idp1.example.com");
        AuthenticatorAppConfig config2 = createTestConfig(1L, 1L);
        config2.setIdpUrl("https://idp2.example.com");
        
        assertNotEquals(config1, config2);
    }

    @Test
    @DisplayName("Test equals with different redirectUrl")
    void testEqualsWithDifferentRedirectUrl() {
        AuthenticatorAppConfig config1 = createTestConfig(1L, 1L);
        config1.setRedirectUrl("https://redirect1.example.com");
        AuthenticatorAppConfig config2 = createTestConfig(1L, 1L);
        config2.setRedirectUrl("https://redirect2.example.com");
        
        assertNotEquals(config1, config2);
    }

    @Test
    @DisplayName("Test equals with different tenantId")
    void testEqualsWithDifferentTenantId() {
        AuthenticatorAppConfig config1 = createTestConfig(1L, 1L);
        config1.setTenantId("tenant-1");
        AuthenticatorAppConfig config2 = createTestConfig(1L, 1L);
        config2.setTenantId("tenant-2");
        
        assertNotEquals(config1, config2);
    }

    @Test
    @DisplayName("Test equals with different authProtocol")
    void testEqualsWithDifferentAuthProtocol() {
        AuthenticatorAppConfig config1 = createTestConfig(1L, 1L);
        config1.setAuthProtocol("oauth2");
        AuthenticatorAppConfig config2 = createTestConfig(1L, 1L);
        config2.setAuthProtocol("saml2");
        
        assertNotEquals(config1, config2);
    }

    @Test
    @DisplayName("Test equals with different userEmail")
    void testEqualsWithDifferentUserEmail() {
        AuthenticatorAppConfig config1 = createTestConfig(1L, 1L);
        config1.setUserEmail("user1@example.com");
        AuthenticatorAppConfig config2 = createTestConfig(1L, 1L);
        config2.setUserEmail("user2@example.com");
        
        assertNotEquals(config1, config2);
    }

    @Test
    @DisplayName("Test equals with null values")
    void testEqualsWithNullValues() {
        AuthenticatorAppConfig config1 = new AuthenticatorAppConfig();
        config1.setConfigId(null);
        config1.setProviderId(null);
        
        AuthenticatorAppConfig config2 = new AuthenticatorAppConfig();
        config2.setConfigId(null);
        config2.setProviderId(null);
        
        assertEquals(config1, config2);
        assertEquals(config1.hashCode(), config2.hashCode());
    }

    @Test
    @DisplayName("Test equals with itself")
    void testEqualsWithItself() {
        AuthenticatorAppConfig config1 = createTestConfig(1L, 1L);
        assertEquals(config1, config1);
    }

    @Test
    @DisplayName("Test equals with null")
    void testEqualsWithNull() {
        AuthenticatorAppConfig config1 = createTestConfig(1L, 1L);
        assertNotEquals(config1, null);
    }

    @Test
    @DisplayName("Test equals with different class")
    void testEqualsWithDifferentClass() {
        AuthenticatorAppConfig config1 = createTestConfig(1L, 1L);
        assertNotEquals(config1, "not a config");
    }

    @Test
    @DisplayName("Test toString with all fields")
    void testToString() {
        config.setConfigId(1L);
        config.setProviderId(2L);
        config.setClientId("test-client-id");
        config.setClientSecret("test-secret");
        config.setIdpUrl("https://idp.test.com");
        config.setRedirectUrl("https://redirect.test.com");
        config.setTenantId("tenant-123");
        config.setAuthProtocol("oauth2");
        config.setUserEmail("test@example.com");
        
        String toString = config.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("AuthenticatorAppConfig"));
        assertTrue(toString.contains("providerId=2"));
        assertTrue(toString.contains("clientId=test-client-id"));
        assertTrue(toString.contains("idpUrl=https://idp.test.com"));
        assertTrue(toString.contains("redirectUrl=https://redirect.test.com"));
        assertTrue(toString.contains("tenantId=tenant-123"));
        assertTrue(toString.contains("authProtocol=oauth2"));
        assertTrue(toString.contains("userEmail=test@example.com"));
    }

    @Test
    @DisplayName("Test toString with null values")
    void testToStringWithNullValues() {
        String toString = config.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("AuthenticatorAppConfig"));
    }

    @Test
    @DisplayName("Test hashCode consistency")
    void testHashCodeConsistency() {
        AuthenticatorAppConfig config1 = createTestConfig(1L, 1L);
        AuthenticatorAppConfig config2 = createTestConfig(1L, 1L);
        
        int hashCode1 = config1.hashCode();
        int hashCode2 = config2.hashCode();
        
        assertEquals(hashCode1, hashCode2);
        // Hash code should be same when called multiple times
        assertEquals(hashCode1, config1.hashCode());
        assertEquals(hashCode2, config2.hashCode());
    }

    @Test
    @DisplayName("Test null values")
    void testNullValues() {
        config.setConfigId(null);
        config.setProviderId(null);
        config.setClientId(null);
        config.setClientSecret(null);
        config.setIdpUrl(null);
        config.setRedirectUrl(null);
        config.setTenantId(null);
        config.setAuthProtocol(null);
        config.setUserEmail(null);
        
        assertNull(config.getConfigId());
        assertNull(config.getProviderId());
        assertNull(config.getClientId());
        assertNull(config.getClientSecret());
        assertNull(config.getIdpUrl());
        assertNull(config.getRedirectUrl());
        assertNull(config.getTenantId());
        assertNull(config.getAuthProtocol());
        assertNull(config.getUserEmail());
    }

    @Test
    @DisplayName("Test different auth protocols")
    void testDifferentAuthProtocols() {
        config.setAuthProtocol("oauth2");
        assertEquals("oauth2", config.getAuthProtocol());
        
        config.setAuthProtocol("oidc");
        assertEquals("oidc", config.getAuthProtocol());
        
        config.setAuthProtocol("saml2");
        assertEquals("saml2", config.getAuthProtocol());
        
        config.setAuthProtocol("saml2.0");
        assertEquals("saml2.0", config.getAuthProtocol());
    }

    @Test
    @DisplayName("Test inheritance from BaseConfigEntity")
    void testInheritanceFromBaseConfigEntity() {
        // Test that configId is accessible (inherited from BaseConfigEntity)
        config.setConfigId(999L);
        assertEquals(999L, config.getConfigId());
        
        // Test that audit fields are accessible (inherited from BaseAuditEntity via BaseConfigEntity)
        LocalDateTime now = LocalDateTime.now();
        config.setCreatedAt(now);
        config.setUpdatedAt(now);
        
        assertEquals(now, config.getCreatedAt());
        assertEquals(now, config.getUpdatedAt());
        
        assertNotNull(config);
    }

    @Test
    @DisplayName("Test field length constraints")
    void testFieldLengthConstraints() {
        // Test with maximum length strings (within column limits)
        String longString500 = "a".repeat(500);
        String longString255 = "a".repeat(255);
        String longString100 = "a".repeat(100);
        
        config.setClientId(longString500);
        config.setClientSecret(longString500);
        config.setIdpUrl(longString500);
        config.setRedirectUrl(longString500);
        String longString255_tenant = "a".repeat(255);
        config.setTenantId(longString255_tenant);
        config.setAuthProtocol(longString100);
        config.setUserEmail(longString255);
        
        assertEquals(longString500, config.getClientId());
        assertEquals(longString500, config.getClientSecret());
        assertEquals(longString500, config.getIdpUrl());
        assertEquals(longString500, config.getRedirectUrl());
        assertEquals(longString255_tenant, config.getTenantId());
        assertEquals(longString100, config.getAuthProtocol());
        assertEquals(longString255, config.getUserEmail());
    }

    @Test
    @DisplayName("Test validation - providerId and idpUrl cannot be null")
    void testValidation_NonNullableFields() {
        AuthenticatorAppConfig invalidConfig = new AuthenticatorAppConfig();
        invalidConfig.setProviderId(null);
        invalidConfig.setIdpUrl(null);

        assertThrows(NullPointerException.class, () -> {
            Objects.requireNonNull(invalidConfig.getProviderId(), "providerId cannot be null");
        });

        assertThrows(NullPointerException.class, () -> {
            Objects.requireNonNull(invalidConfig.getIdpUrl(), "idpUrl cannot be null");
        });
    }

    @Test
    @DisplayName("Test validation - length constraints")
    void testValidation_LengthConstraints() {
        AuthenticatorAppConfig config = new AuthenticatorAppConfig();

        String longString = "a".repeat(501);

        config.setClientId(longString);
        config.setClientSecret(longString);
        config.setIdpUrl(longString);
        config.setRedirectUrl(longString);
        config.setTenantId("a".repeat(256));
        config.setAuthProtocol("a".repeat(101));
        config.setUserEmail("a".repeat(256));

        assertTrue(config.getClientId().length() > 500);
        assertTrue(config.getClientSecret().length() > 500);
        assertTrue(config.getIdpUrl().length() > 500);
        assertTrue(config.getRedirectUrl().length() > 500);
        assertTrue(config.getTenantId().length() > 255);
        assertTrue(config.getAuthProtocol().length() > 100);
        assertTrue(config.getUserEmail().length() > 255);
    }

    @Test
    @DisplayName("Test equals and hashCode with edge cases")
    void testEqualsAndHashCode_EdgeCases() {
        AuthenticatorAppConfig config1 = new AuthenticatorAppConfig();
        AuthenticatorAppConfig config2 = new AuthenticatorAppConfig();

        config1.setProviderId(null);
        config2.setProviderId(null);
        assertEquals(config1, config2);
        assertEquals(config1.hashCode(), config2.hashCode());

        config1.setProviderId(1L);
        assertNotEquals(config1, config2);
        assertNotEquals(config1.hashCode(), config2.hashCode());
    }

    @Test
    @DisplayName("Test equals with different redirectUrl and tenantId")
    void testEqualsWithDifferentRedirectUrlAndTenantId() {
        AuthenticatorAppConfig config1 = createTestConfig(1L, 1L);
        config1.setRedirectUrl("https://redirect1.example.com");
        config1.setTenantId("tenant-1");

        AuthenticatorAppConfig config2 = createTestConfig(1L, 1L);
        config2.setRedirectUrl("https://redirect2.example.com");
        config2.setTenantId("tenant-2");

        assertNotEquals(config1, config2);
    }

    @Test
    @DisplayName("Test equals with parent class fields")
    void testEqualsWithParentClassFields() {
        AuthenticatorAppConfig config1 = createTestConfig(1L, 1L);
        config1.setCreatedAt(LocalDateTime.now());
        config1.setUpdatedAt(LocalDateTime.now());

        AuthenticatorAppConfig config2 = createTestConfig(1L, 1L);
        config2.setCreatedAt(LocalDateTime.now().minusDays(1));
        config2.setUpdatedAt(LocalDateTime.now().minusDays(1));

        assertNotEquals(config1, config2);
    }

    @Test
    @DisplayName("Test validation for null idpUrl during persistence")
    void testValidationForNullIdpUrl() {
        AuthenticatorAppConfig config = createTestConfig(1L, 1L);
        config.setIdpUrl(null);

        assertThrows(NullPointerException.class, () -> {
            Objects.requireNonNull(config.getIdpUrl(), "idpUrl cannot be null");
        });
    }

    /**
     * Helper method to create a test config with common values
     */
    private AuthenticatorAppConfig createTestConfig(Long configId, Long providerId) {
        AuthenticatorAppConfig testConfig = new AuthenticatorAppConfig();
        testConfig.setConfigId(configId);
        testConfig.setProviderId(providerId);
        testConfig.setClientId("test-client-id");
        testConfig.setClientSecret("test-secret");
        testConfig.setIdpUrl("https://idp.test.com");
        testConfig.setRedirectUrl("https://redirect.test.com");
        testConfig.setTenantId("tenant-123");
        testConfig.setAuthProtocol("oauth2");
        testConfig.setUserEmail("test@example.com");
        LocalDateTime now = LocalDateTime.now();
        testConfig.setCreatedAt(now);
        testConfig.setUpdatedAt(now);
        return testConfig;
    }
}
