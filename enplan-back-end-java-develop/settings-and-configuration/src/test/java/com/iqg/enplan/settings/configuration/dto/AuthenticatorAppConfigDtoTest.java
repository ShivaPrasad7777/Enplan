package com.iqg.enplan.settings.configuration.dto;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class AuthenticatorAppConfigDtoTest {

    private AuthenticatorAppConfigDto dto;

    @BeforeEach
    void setUp() {
        dto = new AuthenticatorAppConfigDto();
    }

    @Test
    @DisplayName("Test default constructor")
    void testDefaultConstructor() {
        assertNotNull(dto);
        assertNull(dto.getConfigId());
        assertNull(dto.getProviderId());
    }

    @Test
    @DisplayName("Test allArgsConstructor")
    void testAllArgsConstructor() {
        AuthenticatorAppConfigDto newDto = new AuthenticatorAppConfigDto(
            1L, 2L, "client-id", "client-secret", 
            "https://idp.example.com", "https://callback.com", "tenant-123", "oauth2", "user@example.com"
        );
        
        assertEquals(1L, newDto.getConfigId());
        assertEquals(2L, newDto.getProviderId());
        assertEquals("client-id", newDto.getClientId());
        assertEquals("client-secret", newDto.getClientSecret());
        assertEquals("https://idp.example.com", newDto.getIdpUrl());
        assertEquals("https://callback.com", newDto.getRedirectUrl());
        assertEquals("tenant-123", newDto.getTenantId());
        assertEquals("oauth2", newDto.getAuthProtocol());
        assertEquals("user@example.com", newDto.getUserEmail());
    }

    @Test
    @DisplayName("Test getters and setters")
    void testGettersAndSetters() {
        dto.setConfigId(1L);
        dto.setProviderId(2L);
        dto.setClientId("client-123");
        dto.setClientSecret("secret-456");
        dto.setIdpUrl("https://login.microsoftonline.com");
        dto.setRedirectUrl("https://app.example.com/callback");
        dto.setTenantId("tenant-123");
        dto.setAuthProtocol("oidc");
        dto.setUserEmail("user@example.com");

        assertEquals(1L, dto.getConfigId());
        assertEquals(2L, dto.getProviderId());
        assertEquals("client-123", dto.getClientId());
        assertEquals("secret-456", dto.getClientSecret());
        assertEquals("https://login.microsoftonline.com", dto.getIdpUrl());
        assertEquals("https://app.example.com/callback", dto.getRedirectUrl());
        assertEquals("tenant-123", dto.getTenantId());
        assertEquals("oidc", dto.getAuthProtocol());
        assertEquals("user@example.com", dto.getUserEmail());
    }

    @Test
    @DisplayName("Test equals and hashCode with all fields")
    void testEqualsAndHashCode() {
        AuthenticatorAppConfigDto dto1 = new AuthenticatorAppConfigDto(
            1L, 2L, "client-123", "secret-456",
            "https://idp.example.com", "https://callback.com", "tenant-123", "oauth2", "user@example.com"
        );

        AuthenticatorAppConfigDto dto2 = new AuthenticatorAppConfigDto(
            1L, 2L, "client-123", "secret-456",
            "https://idp.example.com", "https://callback.com", "tenant-123", "oauth2", "user@example.com"
        );

        AuthenticatorAppConfigDto dto3 = new AuthenticatorAppConfigDto(
            2L, 2L, "client-123", "secret-456",
            "https://idp.example.com", "https://callback.com", "tenant-123", "oauth2", "user@example.com"
        );

        assertEquals(dto1, dto2);
        assertNotEquals(dto1, dto3);
        assertEquals(dto1.hashCode(), dto2.hashCode());
    }

    @Test
    @DisplayName("Test equals with null IDs")
    void testEqualsWithNullIds() {
        AuthenticatorAppConfigDto dto1 = new AuthenticatorAppConfigDto();
        dto1.setConfigId(null);
        dto1.setProviderId(null);
        dto1.setClientId("client-123");
        dto1.setClientSecret("secret-456");
        dto1.setIdpUrl("https://idp.example.com");
        dto1.setRedirectUrl("https://callback.com");
        dto1.setTenantId("tenant-123");
        dto1.setAuthProtocol("oauth2");
        dto1.setUserEmail("user@example.com");

        AuthenticatorAppConfigDto dto2 = new AuthenticatorAppConfigDto();
        dto2.setConfigId(null);
        dto2.setProviderId(null);
        dto2.setClientId("client-123");
        dto2.setClientSecret("secret-456");
        dto2.setIdpUrl("https://idp.example.com");
        dto2.setRedirectUrl("https://callback.com");
        dto2.setTenantId("tenant-123");
        dto2.setAuthProtocol("oauth2");
        dto2.setUserEmail("user@example.com");

        assertEquals(dto1, dto2);
        assertEquals(dto1.hashCode(), dto2.hashCode());
    }

    @Test
    @DisplayName("Test equals with different field values")
    void testEqualsWithDifferentFields() {
        AuthenticatorAppConfigDto dto1 = new AuthenticatorAppConfigDto(
            1L, 2L, "client-123", "secret-456",
            "https://idp.example.com", "https://callback.com", "tenant-123", "oauth2", "user@example.com"
        );

        // Different configId
        AuthenticatorAppConfigDto dto2 = new AuthenticatorAppConfigDto(
            2L, 2L, "client-123", "secret-456",
            "https://idp.example.com", "https://callback.com", "tenant-123", "oauth2", "user@example.com"
        );
        assertNotEquals(dto1, dto2);

        // Different providerId
        AuthenticatorAppConfigDto dto3 = new AuthenticatorAppConfigDto(
            1L, 3L, "client-123", "secret-456",
            "https://idp.example.com", "https://callback.com", "tenant-123", "oauth2", "user@example.com"
        );
        assertNotEquals(dto1, dto3);

        // Different clientId
        AuthenticatorAppConfigDto dto4 = new AuthenticatorAppConfigDto(
            1L, 2L, "different-client", "secret-456",
            "https://idp.example.com", "https://callback.com", "tenant-123", "oauth2", "user@example.com"
        );
        assertNotEquals(dto1, dto4);

        // Different clientSecret
        AuthenticatorAppConfigDto dto5 = new AuthenticatorAppConfigDto(
            1L, 2L, "client-123", "different-secret",
            "https://idp.example.com", "https://callback.com", "tenant-123", "oauth2", "user@example.com"
        );
        assertNotEquals(dto1, dto5);

        // Different idpUrl
        AuthenticatorAppConfigDto dto6 = new AuthenticatorAppConfigDto(
            1L, 2L, "client-123", "secret-456",
            "https://different-idp.com", "https://callback.com", "tenant-123", "oauth2", "user@example.com"
        );
        assertNotEquals(dto1, dto6);

        // Different redirectUrl
        AuthenticatorAppConfigDto dto7 = new AuthenticatorAppConfigDto(
            1L, 2L, "client-123", "secret-456",
            "https://idp.example.com", "https://different-callback.com", "tenant-123", "oauth2", "user@example.com"
        );
        assertNotEquals(dto1, dto7);

        // Different tenantId
        AuthenticatorAppConfigDto dto7a = new AuthenticatorAppConfigDto(
            1L, 2L, "client-123", "secret-456",
            "https://idp.example.com", "https://callback.com", "different-tenant", "oauth2", "user@example.com"
        );
        assertNotEquals(dto1, dto7a);

        // Different authProtocol
        AuthenticatorAppConfigDto dto8 = new AuthenticatorAppConfigDto(
            1L, 2L, "client-123", "secret-456",
            "https://idp.example.com", "https://callback.com", "tenant-123", "saml2", "user@example.com"
        );
        assertNotEquals(dto1, dto8);

        // Different userEmail
        AuthenticatorAppConfigDto dto9 = new AuthenticatorAppConfigDto(
            1L, 2L, "client-123", "secret-456",
            "https://idp.example.com", "https://callback.com", "tenant-123", "oauth2", "different@example.com"
        );
        assertNotEquals(dto1, dto9);
    }

    @Test
    @DisplayName("Test equals with null fields")
    void testEqualsWithNullFields() {
        AuthenticatorAppConfigDto dto1 = new AuthenticatorAppConfigDto();
        dto1.setConfigId(null);
        dto1.setProviderId(null);
        dto1.setClientId(null);
        dto1.setClientSecret(null);
        dto1.setIdpUrl(null);
        dto1.setRedirectUrl(null);
        dto1.setTenantId(null);
        dto1.setAuthProtocol(null);
        dto1.setUserEmail(null);

        AuthenticatorAppConfigDto dto2 = new AuthenticatorAppConfigDto();
        dto2.setConfigId(null);
        dto2.setProviderId(null);
        dto2.setClientId(null);
        dto2.setClientSecret(null);
        dto2.setIdpUrl(null);
        dto2.setRedirectUrl(null);
        dto2.setTenantId(null);
        dto2.setAuthProtocol(null);
        dto2.setUserEmail(null);

        assertEquals(dto1, dto2);
        assertEquals(dto1.hashCode(), dto2.hashCode());
    }

    @Test
    @DisplayName("Test equals with self")
    void testEqualsWithSelf() {
        dto.setConfigId(1L);
        dto.setProviderId(2L);
        dto.setClientId("client-123");
        
        assertEquals(dto, dto);
        assertEquals(dto.hashCode(), dto.hashCode());
    }

    @Test
    @DisplayName("Test equals with null object")
    void testEqualsWithNull() {
        dto.setConfigId(1L);
        dto.setClientId("client-123");
        
        assertNotEquals(dto, null);
        assertFalse(dto.equals(null));
    }

    @Test
    @DisplayName("Test equals with different class")
    void testEqualsWithDifferentClass() {
        dto.setConfigId(1L);
        dto.setClientId("client-123");
        
        assertNotEquals(dto, "not an AuthenticatorAppConfigDto");
        assertNotEquals(dto, new Object());
    }

    @Test
    @DisplayName("Test hashCode consistency")
    void testHashCodeConsistency() {
        AuthenticatorAppConfigDto dto1 = new AuthenticatorAppConfigDto(
            1L, 2L, "client-123", "secret-456",
            "https://idp.example.com", "https://callback.com", "tenant-123", "oauth2", "user@example.com"
        );

        int hashCode1 = dto1.hashCode();
        int hashCode2 = dto1.hashCode();
        
        assertEquals(hashCode1, hashCode2);
    }

    @Test
    @DisplayName("Test equals with partially null fields")
    void testEqualsWithPartiallyNullFields() {
        AuthenticatorAppConfigDto dto1 = new AuthenticatorAppConfigDto();
        dto1.setConfigId(1L);
        dto1.setProviderId(null);
        dto1.setClientId("client-123");
        dto1.setClientSecret(null);
        dto1.setIdpUrl("https://idp.example.com");
        dto1.setRedirectUrl(null);
        dto1.setTenantId(null);
        dto1.setAuthProtocol("oauth2");
        dto1.setUserEmail(null);

        AuthenticatorAppConfigDto dto2 = new AuthenticatorAppConfigDto();
        dto2.setConfigId(1L);
        dto2.setProviderId(null);
        dto2.setClientId("client-123");
        dto2.setClientSecret(null);
        dto2.setIdpUrl("https://idp.example.com");
        dto2.setRedirectUrl(null);
        dto2.setTenantId(null);
        dto2.setAuthProtocol("oauth2");
        dto2.setUserEmail(null);

        assertEquals(dto1, dto2);
        assertEquals(dto1.hashCode(), dto2.hashCode());
        
        dto2.setClientSecret("secret-456");
        assertNotEquals(dto1, dto2);
    }

    @Test
    @DisplayName("Test toString")
    void testToString() {
        dto.setConfigId(1L);
        dto.setProviderId(2L);
        dto.setClientId("client-123");
        dto.setClientSecret("secret-456");
        dto.setIdpUrl("https://idp.example.com");
        dto.setRedirectUrl("https://callback.com");
        dto.setTenantId("tenant-123");
        dto.setAuthProtocol("oauth2");
        dto.setUserEmail("user@example.com");
        
        String toString = dto.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("AuthenticatorAppConfigDto"));
        assertTrue(toString.contains("configId=1"));
        assertTrue(toString.contains("providerId=2"));
        assertTrue(toString.contains("clientId=client-123"));
        assertTrue(toString.contains("clientSecret=secret-456"));
        assertTrue(toString.contains("idpUrl=https://idp.example.com"));
        assertTrue(toString.contains("redirectUrl=https://callback.com"));
        assertTrue(toString.contains("tenantId=tenant-123"));
        assertTrue(toString.contains("authProtocol=oauth2"));
        assertTrue(toString.contains("userEmail=user@example.com"));
    }

    @Test
    @DisplayName("Test toString with null values")
    void testToStringWithNullValues() {
        AuthenticatorAppConfigDto newDto = new AuthenticatorAppConfigDto();
        newDto.setConfigId(null);
        newDto.setProviderId(null);
        newDto.setClientId(null);
        
        String toString = newDto.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("AuthenticatorAppConfigDto"));
    }

    @Test
    @DisplayName("Test null values")
    void testNullValues() {
        dto.setConfigId(null);
        dto.setProviderId(null);
        dto.setClientId(null);
        dto.setClientSecret(null);
        dto.setIdpUrl(null);
        dto.setRedirectUrl(null);
        dto.setTenantId(null);
        dto.setAuthProtocol(null);
        dto.setUserEmail(null);

        assertNull(dto.getConfigId());
        assertNull(dto.getProviderId());
        assertNull(dto.getClientId());
        assertNull(dto.getClientSecret());
        assertNull(dto.getIdpUrl());
        assertNull(dto.getRedirectUrl());
        assertNull(dto.getTenantId());
        assertNull(dto.getAuthProtocol());
        assertNull(dto.getUserEmail());
    }

    @Test
    @DisplayName("Test Long fields edge cases")
    void testLongFieldsEdgeCases() {
        dto.setConfigId(0L);
        assertEquals(0L, dto.getConfigId());
        
        dto.setConfigId(Long.MAX_VALUE);
        assertEquals(Long.MAX_VALUE, dto.getConfigId());
        
        dto.setConfigId(Long.MIN_VALUE);
        assertEquals(Long.MIN_VALUE, dto.getConfigId());
        
        dto.setProviderId(100L);
        assertEquals(100L, dto.getProviderId());
        
        dto.setProviderId(-1L);
        assertEquals(-1L, dto.getProviderId());
    }

    @Test
    @DisplayName("Test String fields with various values")
    void testStringFieldsWithVariousValues() {
        // Empty strings
        dto.setClientId("");
        assertEquals("", dto.getClientId());
        
        dto.setClientSecret("");
        assertEquals("", dto.getClientSecret());
        
        // Long strings
        String longString = "a".repeat(1000);
        dto.setIdpUrl(longString);
        assertEquals(longString, dto.getIdpUrl());
        
        // URLs with special characters
        dto.setRedirectUrl("https://example.com/callback?param=value&other=test#fragment");
        assertEquals("https://example.com/callback?param=value&other=test#fragment", dto.getRedirectUrl());
        
        // Auth protocol values
        dto.setAuthProtocol("SAML2");
        assertEquals("SAML2", dto.getAuthProtocol());
        
        dto.setAuthProtocol("OIDC");
        assertEquals("OIDC", dto.getAuthProtocol());
        
        dto.setAuthProtocol("openid-connect");
        assertEquals("openid-connect", dto.getAuthProtocol());
    }

    @Test
    @DisplayName("Test all fields set and retrieved")
    void testAllFieldsSetAndRetrieved() {
        AuthenticatorAppConfigDto completeDto = new AuthenticatorAppConfigDto(
            100L, 200L, "test-client", "test-secret",
            "https://test-idp.com", "https://test-callback.com", "test-tenant", "saml2", "test@example.com"
        );
        
        assertEquals(100L, completeDto.getConfigId());
        assertEquals(200L, completeDto.getProviderId());
        assertEquals("test-client", completeDto.getClientId());
        assertEquals("test-secret", completeDto.getClientSecret());
        assertEquals("https://test-idp.com", completeDto.getIdpUrl());
        assertEquals("https://test-callback.com", completeDto.getRedirectUrl());
        assertEquals("test-tenant", completeDto.getTenantId());
        assertEquals("saml2", completeDto.getAuthProtocol());
        assertEquals("test@example.com", completeDto.getUserEmail());
    }

    @Test
    @DisplayName("Test hashCode with different field combinations")
    void testHashCodeWithDifferentFieldCombinations() {
        AuthenticatorAppConfigDto dto1 = new AuthenticatorAppConfigDto(
            1L, 2L, "client1", "secret1",
            "https://idp1.com", "https://callback1.com", "tenant1", "oauth2", "user1@example.com"
        );
        
        AuthenticatorAppConfigDto dto2 = new AuthenticatorAppConfigDto(
            1L, 2L, "client1", "secret1",
            "https://idp1.com", "https://callback1.com", "tenant1", "oauth2", "user1@example.com"
        );
        
        AuthenticatorAppConfigDto dto3 = new AuthenticatorAppConfigDto(
            1L, 2L, "client2", "secret1",
            "https://idp1.com", "https://callback1.com", "tenant1", "oauth2", "user1@example.com"
        );
        
        assertEquals(dto1.hashCode(), dto2.hashCode());
        // Different hashCodes for different field values (very likely but not guaranteed)
        // We just verify they're equal when objects are equal
        if (!dto1.equals(dto3)) {
            // If equals returns false, hashCodes might be different (though not required)
            // This is just a sanity check
        }
    }

    @Test
    @DisplayName("Test URL fields with various formats")
    void testUrlFieldsWithVariousFormats() {
        // Standard HTTPS URL
        dto.setIdpUrl("https://login.microsoftonline.com/tenant-id");
        assertEquals("https://login.microsoftonline.com/tenant-id", dto.getIdpUrl());
        
        // HTTP URL
        dto.setIdpUrl("http://localhost:8080/idp");
        assertEquals("http://localhost:8080/idp", dto.getIdpUrl());
        
        // URL with path and query
        dto.setRedirectUrl("https://app.example.com/oauth/callback?state=abc123");
        assertEquals("https://app.example.com/oauth/callback?state=abc123", dto.getRedirectUrl());
        
        // URL with port
        dto.setRedirectUrl("https://localhost:8443/callback");
        assertEquals("https://localhost:8443/callback", dto.getRedirectUrl());
    }

    @Test
    @DisplayName("Test client credentials fields")
    void testClientCredentialsFields() {
        // UUID format client ID
        dto.setClientId("123e4567-e89b-12d3-a456-426614174000");
        assertEquals("123e4567-e89b-12d3-a456-426614174000", dto.getClientId());
        
        // Numeric client ID
        dto.setClientId("123456789");
        assertEquals("123456789", dto.getClientId());
        
        // Base64-like secret
        dto.setClientSecret("dGVzdC1zZWNyZXQta2V5LXNob3VsZC1iZS1sb25nLWVuY3J5cHRlZA==");
        assertEquals("dGVzdC1zZWNyZXQta2V5LXNob3VsZC1iZS1sb25nLWVuY3J5cHRlZA==", dto.getClientSecret());
    }

    @Test
    @DisplayName("Test no-args constructor with all fields")
    void testNoArgsConstructorWithAllFields() {
        AuthenticatorAppConfigDto newDto = new AuthenticatorAppConfigDto();
        assertNull(newDto.getConfigId());
        assertNull(newDto.getProviderId());
        assertNull(newDto.getClientId());
        assertNull(newDto.getClientSecret());
        assertNull(newDto.getIdpUrl());
        assertNull(newDto.getRedirectUrl());
        assertNull(newDto.getTenantId());
        assertNull(newDto.getAuthProtocol());
        assertNull(newDto.getUserEmail());
    }
}
