package com.iqg.enplan.settings.configuration.dto;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class SsoConfigDtoTest {

    private SsoConfigDto dto;

    @BeforeEach
    void setUp() {
        dto = new SsoConfigDto();
        dto.setConfigId(1L);
        dto.setProviderId(1L);
        dto.setAuthProtocol("oauth2");
        dto.setClientId("client-id");
        dto.setClientSecret("client-secret");
        dto.setIdpUrl("https://login.microsoftonline.com/tenant");
    }

    @Test
    @DisplayName("Test getters and setters")
    void testGettersAndSetters() {
        assertEquals(1L, dto.getConfigId());
        assertEquals(1L, dto.getProviderId());
        assertEquals("oauth2", dto.getAuthProtocol());
        assertEquals("client-id", dto.getClientId());
        assertEquals("client-secret", dto.getClientSecret());
        assertEquals("https://login.microsoftonline.com/tenant", dto.getIdpUrl());
    }

    @Test
    @DisplayName("Test all fields")
    void testAllFields() {
        dto.setCertificate("certificate-data");
        dto.setRedirectUrl("https://example.com/callback");
        dto.setTenantId("tenant-123");

        assertEquals("certificate-data", dto.getCertificate());
        assertEquals("https://example.com/callback", dto.getRedirectUrl());
        assertEquals("tenant-123", dto.getTenantId());
    }

    @Test
    @DisplayName("Test no-args constructor")
    void testNoArgsConstructor() {
        SsoConfigDto newDto = new SsoConfigDto();
        assertNull(newDto.getConfigId());
        assertNull(newDto.getProviderId());
        assertNull(newDto.getAuthProtocol());
    }

    @Test
    @DisplayName("Test all-args constructor")
    void testAllArgsConstructor() {
        SsoConfigDto newDto = new SsoConfigDto(
            2L, 2L, "client-2", "secret-2", 
            "https://idp.example.com", "cert-2", 
            "https://callback.com", "tenant-2", "saml2"
        );
        
        assertEquals(2L, newDto.getConfigId());
        assertEquals(2L, newDto.getProviderId());
        assertEquals("client-2", newDto.getClientId());
        assertEquals("secret-2", newDto.getClientSecret());
        assertEquals("https://idp.example.com", newDto.getIdpUrl());
        assertEquals("cert-2", newDto.getCertificate());
        assertEquals("https://callback.com", newDto.getRedirectUrl());
        assertEquals("tenant-2", newDto.getTenantId());
        assertEquals("saml2", newDto.getAuthProtocol());
    }

    @Test
    @DisplayName("Test equals and hashCode with all fields")
    void testEqualsAndHashCode() {
        SsoConfigDto dto1 = new SsoConfigDto(
            1L, 1L, "client-id", "client-secret",
            "https://idp.example.com", "cert-data",
            "https://callback.com", "tenant-123", "oauth2"
        );

        SsoConfigDto dto2 = new SsoConfigDto(
            1L, 1L, "client-id", "client-secret",
            "https://idp.example.com", "cert-data",
            "https://callback.com", "tenant-123", "oauth2"
        );

        SsoConfigDto dto3 = new SsoConfigDto(
            2L, 1L, "client-id", "client-secret",
            "https://idp.example.com", "cert-data",
            "https://callback.com", "tenant-123", "oauth2"
        );

        assertEquals(dto1, dto2);
        assertNotEquals(dto1, dto3);
        assertEquals(dto1.hashCode(), dto2.hashCode());
    }

    @Test
    @DisplayName("Test equals with null IDs")
    void testEqualsWithNullIds() {
        SsoConfigDto dto1 = new SsoConfigDto();
        dto1.setConfigId(null);
        dto1.setProviderId(null);
        dto1.setClientId("client-id");
        dto1.setClientSecret("client-secret");
        dto1.setIdpUrl("https://idp.example.com");
        dto1.setCertificate("cert-data");
        dto1.setRedirectUrl("https://callback.com");
        dto1.setTenantId("tenant-123");
        dto1.setAuthProtocol("oauth2");

        SsoConfigDto dto2 = new SsoConfigDto();
        dto2.setConfigId(null);
        dto2.setProviderId(null);
        dto2.setClientId("client-id");
        dto2.setClientSecret("client-secret");
        dto2.setIdpUrl("https://idp.example.com");
        dto2.setCertificate("cert-data");
        dto2.setRedirectUrl("https://callback.com");
        dto2.setTenantId("tenant-123");
        dto2.setAuthProtocol("oauth2");

        assertEquals(dto1, dto2);
        assertEquals(dto1.hashCode(), dto2.hashCode());
    }

    @Test
    @DisplayName("Test equals with different field values")
    void testEqualsWithDifferentFields() {
        SsoConfigDto dto1 = new SsoConfigDto(
            1L, 1L, "client-id", "client-secret",
            "https://idp.example.com", "cert-data",
            "https://callback.com", "tenant-123", "oauth2"
        );

        // Different configId
        SsoConfigDto dto2 = new SsoConfigDto(
            2L, 1L, "client-id", "client-secret",
            "https://idp.example.com", "cert-data",
            "https://callback.com", "tenant-123", "oauth2"
        );
        assertNotEquals(dto1, dto2);

        // Different providerId
        SsoConfigDto dto3 = new SsoConfigDto(
            1L, 2L, "client-id", "client-secret",
            "https://idp.example.com", "cert-data",
            "https://callback.com", "tenant-123", "oauth2"
        );
        assertNotEquals(dto1, dto3);

        // Different clientId
        SsoConfigDto dto4 = new SsoConfigDto(
            1L, 1L, "different-client", "client-secret",
            "https://idp.example.com", "cert-data",
            "https://callback.com", "tenant-123", "oauth2"
        );
        assertNotEquals(dto1, dto4);

        // Different clientSecret
        SsoConfigDto dto5 = new SsoConfigDto(
            1L, 1L, "client-id", "different-secret",
            "https://idp.example.com", "cert-data",
            "https://callback.com", "tenant-123", "oauth2"
        );
        assertNotEquals(dto1, dto5);

        // Different idpUrl
        SsoConfigDto dto6 = new SsoConfigDto(
            1L, 1L, "client-id", "client-secret",
            "https://different-idp.com", "cert-data",
            "https://callback.com", "tenant-123", "oauth2"
        );
        assertNotEquals(dto1, dto6);

        // Different certificate
        SsoConfigDto dto7 = new SsoConfigDto(
            1L, 1L, "client-id", "client-secret",
            "https://idp.example.com", "different-cert",
            "https://callback.com", "tenant-123", "oauth2"
        );
        assertNotEquals(dto1, dto7);

        // Different redirectUrl
        SsoConfigDto dto8 = new SsoConfigDto(
            1L, 1L, "client-id", "client-secret",
            "https://idp.example.com", "cert-data",
            "https://different-callback.com", "tenant-123", "oauth2"
        );
        assertNotEquals(dto1, dto8);

        // Different tenantId
        SsoConfigDto dto9 = new SsoConfigDto(
            1L, 1L, "client-id", "client-secret",
            "https://idp.example.com", "cert-data",
            "https://callback.com", "different-tenant", "oauth2"
        );
        assertNotEquals(dto1, dto9);

        // Different authProtocol
        SsoConfigDto dto10 = new SsoConfigDto(
            1L, 1L, "client-id", "client-secret",
            "https://idp.example.com", "cert-data",
            "https://callback.com", "tenant-123", "saml2"
        );
        assertNotEquals(dto1, dto10);
    }

    @Test
    @DisplayName("Test equals with null fields")
    void testEqualsWithNullFields() {
        SsoConfigDto dto1 = new SsoConfigDto();
        dto1.setConfigId(null);
        dto1.setProviderId(null);
        dto1.setClientId(null);
        dto1.setClientSecret(null);
        dto1.setIdpUrl(null);
        dto1.setCertificate(null);
        dto1.setRedirectUrl(null);
        dto1.setTenantId(null);
        dto1.setAuthProtocol(null);

        SsoConfigDto dto2 = new SsoConfigDto();
        dto2.setConfigId(null);
        dto2.setProviderId(null);
        dto2.setClientId(null);
        dto2.setClientSecret(null);
        dto2.setIdpUrl(null);
        dto2.setCertificate(null);
        dto2.setRedirectUrl(null);
        dto2.setTenantId(null);
        dto2.setAuthProtocol(null);

        assertEquals(dto1, dto2);
        assertEquals(dto1.hashCode(), dto2.hashCode());
    }

    @Test
    @DisplayName("Test equals with self")
    void testEqualsWithSelf() {
        assertEquals(dto, dto);
        assertEquals(dto.hashCode(), dto.hashCode());
    }

    @Test
    @DisplayName("Test equals with null object")
    void testEqualsWithNull() {
        assertNotEquals(dto, null);
        assertFalse(dto.equals(null));
    }

    @Test
    @DisplayName("Test equals with different class")
    void testEqualsWithDifferentClass() {
        assertNotEquals(dto, "not an SsoConfigDto");
        assertNotEquals(dto, new Object());
    }

    @Test
    @DisplayName("Test hashCode consistency")
    void testHashCodeConsistency() {
        SsoConfigDto dto1 = new SsoConfigDto(
            1L, 1L, "client-id", "client-secret",
            "https://idp.example.com", "cert-data",
            "https://callback.com", "tenant-123", "oauth2"
        );

        int hashCode1 = dto1.hashCode();
        int hashCode2 = dto1.hashCode();
        
        assertEquals(hashCode1, hashCode2);
    }

    @Test
    @DisplayName("Test equals with partially null fields")
    void testEqualsWithPartiallyNullFields() {
        SsoConfigDto dto1 = new SsoConfigDto();
        dto1.setConfigId(1L);
        dto1.setProviderId(null);
        dto1.setClientId("client-id");
        dto1.setClientSecret(null);
        dto1.setIdpUrl("https://idp.example.com");
        dto1.setCertificate(null);
        dto1.setRedirectUrl("https://callback.com");
        dto1.setTenantId(null);
        dto1.setAuthProtocol("oauth2");

        SsoConfigDto dto2 = new SsoConfigDto();
        dto2.setConfigId(1L);
        dto2.setProviderId(null);
        dto2.setClientId("client-id");
        dto2.setClientSecret(null);
        dto2.setIdpUrl("https://idp.example.com");
        dto2.setCertificate(null);
        dto2.setRedirectUrl("https://callback.com");
        dto2.setTenantId(null);
        dto2.setAuthProtocol("oauth2");

        assertEquals(dto1, dto2);
        assertEquals(dto1.hashCode(), dto2.hashCode());
        
        dto2.setCertificate("cert-data");
        assertNotEquals(dto1, dto2);
    }

    @Test
    @DisplayName("Test toString")
    void testToString() {
        dto.setCertificate("certificate-data");
        dto.setRedirectUrl("https://example.com/callback");
        dto.setTenantId("tenant-123");
        
        String toString = dto.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("SsoConfigDto"));
        assertTrue(toString.contains("configId=1"));
        assertTrue(toString.contains("providerId=1"));
        assertTrue(toString.contains("clientId=client-id"));
        assertTrue(toString.contains("clientSecret=client-secret"));
        assertTrue(toString.contains("idpUrl=https://login.microsoftonline.com/tenant"));
        assertTrue(toString.contains("certificate=certificate-data"));
        assertTrue(toString.contains("redirectUrl=https://example.com/callback"));
        assertTrue(toString.contains("tenantId=tenant-123"));
        assertTrue(toString.contains("authProtocol=oauth2"));
    }

    @Test
    @DisplayName("Test toString with null values")
    void testToStringWithNullValues() {
        SsoConfigDto newDto = new SsoConfigDto();
        newDto.setConfigId(null);
        newDto.setProviderId(null);
        newDto.setClientId(null);
        
        String toString = newDto.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("SsoConfigDto"));
    }

    @Test
    @DisplayName("Test null values")
    void testNullValues() {
        SsoConfigDto newDto = new SsoConfigDto();
        newDto.setConfigId(null);
        newDto.setProviderId(null);
        newDto.setClientId(null);
        newDto.setClientSecret(null);
        newDto.setIdpUrl(null);
        newDto.setCertificate(null);
        newDto.setRedirectUrl(null);
        newDto.setTenantId(null);
        newDto.setAuthProtocol(null);

        assertNull(newDto.getConfigId());
        assertNull(newDto.getProviderId());
        assertNull(newDto.getClientId());
        assertNull(newDto.getClientSecret());
        assertNull(newDto.getIdpUrl());
        assertNull(newDto.getCertificate());
        assertNull(newDto.getRedirectUrl());
        assertNull(newDto.getTenantId());
        assertNull(newDto.getAuthProtocol());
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
        dto.setRedirectUrl("https://example.com/callback?param=value&other=test");
        assertEquals("https://example.com/callback?param=value&other=test", dto.getRedirectUrl());
        
        // Tenant ID formats
        dto.setTenantId("123e4567-e89b-12d3-a456-426614174000");
        assertEquals("123e4567-e89b-12d3-a456-426614174000", dto.getTenantId());
        
        // Auth protocol values
        dto.setAuthProtocol("SAML2");
        assertEquals("SAML2", dto.getAuthProtocol());
        
        dto.setAuthProtocol("OIDC");
        assertEquals("OIDC", dto.getAuthProtocol());
    }

    @Test
    @DisplayName("Test certificate field with various formats")
    void testCertificateFieldWithVariousFormats() {
        // PEM format
        String pemCert = "-----BEGIN CERTIFICATE-----\nMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8A\n-----END CERTIFICATE-----";
        dto.setCertificate(pemCert);
        assertEquals(pemCert, dto.getCertificate());
        
        // Base64 format
        String base64Cert = "MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8A";
        dto.setCertificate(base64Cert);
        assertEquals(base64Cert, dto.getCertificate());
        
        // Null certificate
        dto.setCertificate(null);
        assertNull(dto.getCertificate());
    }

    @Test
    @DisplayName("Test all fields set and retrieved")
    void testAllFieldsSetAndRetrieved() {
        SsoConfigDto completeDto = new SsoConfigDto(
            100L, 200L, "test-client", "test-secret",
            "https://test-idp.com", "test-cert",
            "https://test-callback.com", "test-tenant", "saml2"
        );
        
        assertEquals(100L, completeDto.getConfigId());
        assertEquals(200L, completeDto.getProviderId());
        assertEquals("test-client", completeDto.getClientId());
        assertEquals("test-secret", completeDto.getClientSecret());
        assertEquals("https://test-idp.com", completeDto.getIdpUrl());
        assertEquals("test-cert", completeDto.getCertificate());
        assertEquals("https://test-callback.com", completeDto.getRedirectUrl());
        assertEquals("test-tenant", completeDto.getTenantId());
        assertEquals("saml2", completeDto.getAuthProtocol());
    }

    @Test
    @DisplayName("Test hashCode with different field combinations")
    void testHashCodeWithDifferentFieldCombinations() {
        SsoConfigDto dto1 = new SsoConfigDto(
            1L, 1L, "client1", "secret1",
            "https://idp1.com", "cert1",
            "https://callback1.com", "tenant1", "oauth2"
        );
        
        SsoConfigDto dto2 = new SsoConfigDto(
            1L, 1L, "client1", "secret1",
            "https://idp1.com", "cert1",
            "https://callback1.com", "tenant1", "oauth2"
        );
        
        SsoConfigDto dto3 = new SsoConfigDto(
            1L, 1L, "client2", "secret1",
            "https://idp1.com", "cert1",
            "https://callback1.com", "tenant1", "oauth2"
        );
        
        assertEquals(dto1.hashCode(), dto2.hashCode());
        // Different hashCodes for different field values (very likely but not guaranteed)
        // We just verify they're equal when objects are equal
        if (!dto1.equals(dto3)) {
            // If equals returns false, hashCodes might be different (though not required)
            // This is just a sanity check
        }
    }
}

