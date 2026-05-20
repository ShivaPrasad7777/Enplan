package com.iqg.enplan.settings.configuration.dto;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

class MicrosoftSsoConfigRequestTest {

    private Validator validator;
    private MicrosoftSsoConfigRequest request;

    @BeforeEach
    void setUp() {
        ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
        
        request = new MicrosoftSsoConfigRequest();
        request.setAuthProtocol("oauth2");
        request.setClientId("client-id-123");
        request.setClientSecret("client-secret-456");
        request.setIdpUrl("https://login.microsoftonline.com/tenant-id");
        request.setRedirectUrl("https://app.example.com/callback");
        request.setTenantId("12345678-1234-1234-1234-123456789012");
    }

    @Test
    @DisplayName("Test valid OAuth2 request")
    void testValidOAuth2Request() {
        Set<ConstraintViolation<MicrosoftSsoConfigRequest>> violations = validator.validate(request);
        assertTrue(violations.isEmpty());
    }

    @Test
    @DisplayName("Test valid SAML2 request")
    void testValidSaml2Request() {
        request.setAuthProtocol("saml2");
        request.setCertificate("-----BEGIN CERTIFICATE-----\nCERT_DATA\n-----END CERTIFICATE-----");
        request.setClientId(null);
        request.setClientSecret(null);
        request.setRedirectUrl(null);
        
        Set<ConstraintViolation<MicrosoftSsoConfigRequest>> violations = validator.validate(request);
        assertTrue(violations.isEmpty());
    }

    @Test
    @DisplayName("Test null authProtocol")
    void testNullAuthProtocol() {
        request.setAuthProtocol(null);
        Set<ConstraintViolation<MicrosoftSsoConfigRequest>> violations = validator.validate(request);
        assertFalse(violations.isEmpty());
        assertTrue(violations.stream()
            .anyMatch(v -> v.getPropertyPath().toString().equals("authProtocol")));
    }

    @Test
    @DisplayName("Test invalid authProtocol pattern")
    void testInvalidAuthProtocolPattern() {
        request.setAuthProtocol("invalid-protocol");
        Set<ConstraintViolation<MicrosoftSsoConfigRequest>> violations = validator.validate(request);
        assertFalse(violations.isEmpty());
    }

    @Test
    @DisplayName("Test valid authProtocol values")
    void testValidAuthProtocolValues() {
        String[] validProtocols = {"oauth2", "saml2", "saml", "oidc"};
        for (String protocol : validProtocols) {
            request.setAuthProtocol(protocol);
            Set<ConstraintViolation<MicrosoftSsoConfigRequest>> violations = validator.validate(request);
            assertTrue(violations.isEmpty(), "Protocol " + protocol + " should be valid");
        }
    }

    @Test
    @DisplayName("Test null idpUrl")
    void testNullIdpUrl() {
        request.setIdpUrl(null);
        Set<ConstraintViolation<MicrosoftSsoConfigRequest>> violations = validator.validate(request);
        assertFalse(violations.isEmpty());
        assertTrue(violations.stream()
            .anyMatch(v -> v.getPropertyPath().toString().equals("idpUrl")));
    }

    @Test
    @DisplayName("Test empty idpUrl")
    void testEmptyIdpUrl() {
        request.setIdpUrl("");
        Set<ConstraintViolation<MicrosoftSsoConfigRequest>> violations = validator.validate(request);
        assertFalse(violations.isEmpty());
    }

    @Test
    @DisplayName("Test allArgsConstructor")
    void testAllArgsConstructor() {
        MicrosoftSsoConfigRequest newRequest = new MicrosoftSsoConfigRequest(
            "saml2", "client-id", "secret", "https://idp.example.com",
            "cert-data", "https://callback.com", "tenant-123"
        );
        
        assertEquals("saml2", newRequest.getAuthProtocol());
        assertEquals("client-id", newRequest.getClientId());
        assertEquals("secret", newRequest.getClientSecret());
        assertEquals("https://idp.example.com", newRequest.getIdpUrl());
        assertEquals("cert-data", newRequest.getCertificate());
        assertEquals("https://callback.com", newRequest.getRedirectUrl());
        assertEquals("tenant-123", newRequest.getTenantId());
    }

    @Test
    @DisplayName("Test builder pattern")
    void testBuilderPattern() {
        MicrosoftSsoConfigRequest builtRequest = MicrosoftSsoConfigRequest.builder()
            .authProtocol("oidc")
            .clientId("oidc-client")
            .clientSecret("oidc-secret")
            .idpUrl("https://oidc.example.com")
            .tenantId("oidc-tenant")
            .certificate("-----BEGIN CERTIFICATE-----\nBUILT_CERT\n-----END CERTIFICATE-----")
            .redirectUrl("https://oidc.example.com/callback")
            .build();
        
        assertEquals("oidc", builtRequest.getAuthProtocol());
        assertEquals("oidc-client", builtRequest.getClientId());
        assertEquals("oidc-secret", builtRequest.getClientSecret());
        assertEquals("https://oidc.example.com", builtRequest.getIdpUrl());
        assertEquals("oidc-tenant", builtRequest.getTenantId());
        assertEquals("-----BEGIN CERTIFICATE-----\nBUILT_CERT\n-----END CERTIFICATE-----", builtRequest.getCertificate());
        assertEquals("https://oidc.example.com/callback", builtRequest.getRedirectUrl());
    }

    @Test
    @DisplayName("Test getters and setters for all fields")
    void testAllGettersSetters() {
        MicrosoftSsoConfigRequest r = new MicrosoftSsoConfigRequest();
        r.setAuthProtocol("saml");
        r.setClientId("cid");
        r.setClientSecret("csecret");
        r.setIdpUrl("https://idp.local");
        r.setCertificate("CERT");
        r.setRedirectUrl("https://app.local/ret");
        r.setTenantId("tenant-xyz");

        assertEquals("saml", r.getAuthProtocol());
        assertEquals("cid", r.getClientId());
        assertEquals("csecret", r.getClientSecret());
        assertEquals("https://idp.local", r.getIdpUrl());
        assertEquals("CERT", r.getCertificate());
        assertEquals("https://app.local/ret", r.getRedirectUrl());
        assertEquals("tenant-xyz", r.getTenantId());
    }

    @Test
    @DisplayName("Test equals with different null fields and symmetric equality")
    void testEqualsWithNullsAndSymmetry() {
        MicrosoftSsoConfigRequest a = new MicrosoftSsoConfigRequest();
        MicrosoftSsoConfigRequest b = new MicrosoftSsoConfigRequest();

        // both nulls — should be equal
        assertEquals(a, b);

        a.setAuthProtocol("oauth2");
        // now not equal
        assertNotEquals(a, b);

        b.setAuthProtocol("oauth2");
        // symmetry
        assertEquals(a, b);

        // compare to different type
        assertNotEquals(a, "some string");
    }

    @Test
    @DisplayName("Test equals reflexive and canEqual false path")
    void testEqualsReflexiveAndCanEqualFalse() {
        MicrosoftSsoConfigRequest a = new MicrosoftSsoConfigRequest();
        // reflexive
        assertEquals(a, a);

        // create a subclass that disables canEqual to exercise that branch
        MicrosoftSsoConfigRequest sub = new MicrosoftSsoConfigRequest() {
            @Override
            public boolean canEqual(Object other) {
                return false;
            }
        };

        // when other.canEqual(this) returns false, equals may be asymmetric
        assertFalse(a.equals(sub));
        // subclass.equals(base) may return true because base.canEqual(sub) is true
        assertTrue(sub.equals(a));
    }

    @Test
    @DisplayName("Test hashCode with nulls and all-fields set")
    void testHashCodeNullsAndAllFields() {
        MicrosoftSsoConfigRequest nulls = new MicrosoftSsoConfigRequest();
        int hNull = nulls.hashCode();

        MicrosoftSsoConfigRequest full = new MicrosoftSsoConfigRequest(
            "oauth2", "cid", "csecret", "https://idp", "CERT", "https://app/ret", "tenant-xyz"
        );
        int hFull = full.hashCode();

        // hashCodes should be deterministic and likely differ between null-only and full objects
        assertEquals(hNull, nulls.hashCode());
        assertEquals(hFull, full.hashCode());
        assertNotEquals(hNull, hFull);
    }

    @Test
    @DisplayName("Test equals inequality for each field")
    void testEqualsInequalityForEachField() {
        MicrosoftSsoConfigRequest base = new MicrosoftSsoConfigRequest(
            "oauth2", "cid", "csecret", "https://idp.example.com",
            "CERT", "https://app.example.com/callback", "tenant-123"
        );

        MicrosoftSsoConfigRequest diff;

        diff = new MicrosoftSsoConfigRequest(
            "saml2", "cid", "csecret", "https://idp.example.com", "CERT", "https://app.example.com/callback", "tenant-123"
        );
        assertNotEquals(base, diff);
        assertNotEquals(diff, base);

        diff = new MicrosoftSsoConfigRequest(
            "oauth2", "other-cid", "csecret", "https://idp.example.com", "CERT", "https://app.example.com/callback", "tenant-123"
        );
        assertNotEquals(base, diff);

        diff = new MicrosoftSsoConfigRequest(
            "oauth2", "cid", "other-secret", "https://idp.example.com", "CERT", "https://app.example.com/callback", "tenant-123"
        );
        assertNotEquals(base, diff);

        diff = new MicrosoftSsoConfigRequest(
            "oauth2", "cid", "csecret", "https://different.example.com", "CERT", "https://app.example.com/callback", "tenant-123"
        );
        assertNotEquals(base, diff);

        diff = new MicrosoftSsoConfigRequest(
            "oauth2", "cid", "csecret", "https://idp.example.com", "DIFFERENT_CERT", "https://app.example.com/callback", "tenant-123"
        );
        assertNotEquals(base, diff);

        diff = new MicrosoftSsoConfigRequest(
            "oauth2", "cid", "csecret", "https://idp.example.com", "CERT", "https://different.example.com/callback", "tenant-123"
        );
        assertNotEquals(base, diff);

        diff = new MicrosoftSsoConfigRequest(
            "oauth2", "cid", "csecret", "https://idp.example.com", "CERT", "https://app.example.com/callback", "other-tenant"
        );
        assertNotEquals(base, diff);

        // Null vs value cases
        diff = new MicrosoftSsoConfigRequest(null, "cid", "csecret", "https://idp.example.com", "CERT", "https://app.example.com/callback", "tenant-123");
        assertNotEquals(base, diff);

        diff = new MicrosoftSsoConfigRequest("oauth2", null, "csecret", "https://idp.example.com", "CERT", "https://app.example.com/callback", "tenant-123");
        assertNotEquals(base, diff);

        diff = new MicrosoftSsoConfigRequest("oauth2", "cid", null, "https://idp.example.com", "CERT", "https://app.example.com/callback", "tenant-123");
        assertNotEquals(base, diff);
    }

    @Test
    @DisplayName("Test equals and hashCode")
    void testEqualsAndHashCode() {
        MicrosoftSsoConfigRequest request1 = new MicrosoftSsoConfigRequest();
        request1.setAuthProtocol("oauth2");
        request1.setIdpUrl("https://idp.example.com");

        MicrosoftSsoConfigRequest request2 = new MicrosoftSsoConfigRequest();
        request2.setAuthProtocol("oauth2");
        request2.setIdpUrl("https://idp.example.com");

        MicrosoftSsoConfigRequest request3 = new MicrosoftSsoConfigRequest();
        request3.setAuthProtocol("saml2");
        request3.setIdpUrl("https://idp.example.com");

        assertEquals(request1, request2);
        assertNotEquals(request1, request3);
        assertEquals(request1.hashCode(), request2.hashCode());
    }

    @Test
    @DisplayName("Test toString")
    void testToString() {
        String toString = request.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("MicrosoftSsoConfigRequest"));
    }

    @Test
    @DisplayName("Test noArgsConstructor")
    void testNoArgsConstructor() {
        MicrosoftSsoConfigRequest newRequest = new MicrosoftSsoConfigRequest();
        assertNull(newRequest.getAuthProtocol());
        assertNull(newRequest.getIdpUrl());
    }
}
