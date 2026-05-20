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

class GoogleSsoConfigRequestTest {

    private GoogleSsoConfigRequest request;
    private Validator validator;

    @BeforeEach
    void setUp() {
        ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
        request = new GoogleSsoConfigRequest();
    }

    @Test
    @DisplayName("Test GoogleSsoConfigRequest - Default Constructor")
    void testDefaultConstructor() {
        assertNotNull(request);
        assertNull(request.getAuthProtocol());
        assertNull(request.getClientId());
    }

    @Test
    @DisplayName("Test GoogleSsoConfigRequest - Builder")
    void testBuilder() {
        GoogleSsoConfigRequest request = GoogleSsoConfigRequest.builder()
                .authProtocol("oauth2")
                .clientId("client-id-123.apps.googleusercontent.com")
                .clientSecret("client-secret-123")
                .idpUrl("https://accounts.google.com/o/oauth2/v2/auth")
                .redirectUrl("https://example.com/callback")
                .tenantId("tenant-123")
                .build();

        assertEquals("oauth2", request.getAuthProtocol());
        assertEquals("client-id-123.apps.googleusercontent.com", request.getClientId());
        assertEquals("client-secret-123", request.getClientSecret());
        assertEquals("https://accounts.google.com/o/oauth2/v2/auth", request.getIdpUrl());
        assertEquals("https://example.com/callback", request.getRedirectUrl());
        assertEquals("tenant-123", request.getTenantId());
    }

    @Test
    @DisplayName("Test GoogleSsoConfigRequest - Setters and Getters")
    void testSettersAndGetters() {
        request.setAuthProtocol("oauth2");
        request.setClientId("client-id-123");
        request.setClientSecret("client-secret-123");
        request.setIdpUrl("https://accounts.google.com/o/oauth2/v2/auth");
        request.setRedirectUrl("https://example.com/callback");
        request.setTenantId("tenant-123");

        assertEquals("oauth2", request.getAuthProtocol());
        assertEquals("client-id-123", request.getClientId());
        assertEquals("client-secret-123", request.getClientSecret());
        assertEquals("https://accounts.google.com/o/oauth2/v2/auth", request.getIdpUrl());
        assertEquals("https://example.com/callback", request.getRedirectUrl());
        assertEquals("tenant-123", request.getTenantId());
    }

    @Test
    @DisplayName("Test GoogleSsoConfigRequest - AllArgsConstructor")
    void testAllArgsConstructor() {
        GoogleSsoConfigRequest request = new GoogleSsoConfigRequest(
                "oauth2", "client-id", "secret", "idp-url", "redirect-url", "tenant-id"
        );

        assertEquals("oauth2", request.getAuthProtocol());
        assertEquals("client-id", request.getClientId());
        assertEquals("secret", request.getClientSecret());
    }

    @Test
    @DisplayName("Test GoogleSsoConfigRequest - Validation: Auth protocol required")
    void testValidation_AuthProtocolRequired() {
        Set<ConstraintViolation<GoogleSsoConfigRequest>> violations = validator.validate(request);
        assertTrue(violations.size() >= 1);
        assertTrue(violations.stream().anyMatch(v -> v.getPropertyPath().toString().equals("authProtocol")));
    }

    @Test
    @DisplayName("Test GoogleSsoConfigRequest - Validation: Auth protocol pattern")
    void testValidation_AuthProtocolPattern() {
        request.setAuthProtocol("saml2");
        request.setClientId("client-id");
        request.setClientSecret("secret");
        request.setIdpUrl("https://example.com");
        request.setRedirectUrl("https://example.com/callback");
        Set<ConstraintViolation<GoogleSsoConfigRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("authProtocol")));
    }

    @Test
    @DisplayName("Test GoogleSsoConfigRequest - Validation: Valid auth protocols")
    void testValidation_ValidAuthProtocols() {
        String[] validProtocols = {"oauth2", "oidc"};
        for (String protocol : validProtocols) {
            request.setAuthProtocol(protocol);
            request.setClientId("client-id");
            request.setClientSecret("secret");
            request.setIdpUrl("https://example.com");
            request.setRedirectUrl("https://example.com/callback");
            Set<ConstraintViolation<GoogleSsoConfigRequest>> violations = validator.validate(request);
            assertFalse(violations.stream().anyMatch(v -> 
                v.getPropertyPath().toString().equals("authProtocol")));
        }
    }

    @Test
    @DisplayName("Test GoogleSsoConfigRequest - Validation: Client ID required")
    void testValidation_ClientIdRequired() {
        request.setAuthProtocol("oauth2");
        request.setClientSecret("secret");
        request.setIdpUrl("https://example.com");
        request.setRedirectUrl("https://example.com/callback");
        Set<ConstraintViolation<GoogleSsoConfigRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("clientId")));
    }

    @Test
    @DisplayName("Test GoogleSsoConfigRequest - Validation: Client secret required")
    void testValidation_ClientSecretRequired() {
        request.setAuthProtocol("oauth2");
        request.setClientId("client-id");
        request.setIdpUrl("https://example.com");
        request.setRedirectUrl("https://example.com/callback");
        Set<ConstraintViolation<GoogleSsoConfigRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("clientSecret")));
    }

    @Test
    @DisplayName("Test GoogleSsoConfigRequest - Validation: IdP URL required")
    void testValidation_IdpUrlRequired() {
        request.setAuthProtocol("oauth2");
        request.setClientId("client-id");
        request.setClientSecret("secret");
        request.setRedirectUrl("https://example.com/callback");
        Set<ConstraintViolation<GoogleSsoConfigRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("idpUrl")));
    }

    @Test
    @DisplayName("Test GoogleSsoConfigRequest - Validation: Redirect URL required")
    void testValidation_RedirectUrlRequired() {
        request.setAuthProtocol("oauth2");
        request.setClientId("client-id");
        request.setClientSecret("secret");
        request.setIdpUrl("https://example.com");
        Set<ConstraintViolation<GoogleSsoConfigRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("redirectUrl")));
    }

    @Test
    @DisplayName("Test GoogleSsoConfigRequest - Equals and hashCode")
    void testEqualsAndHashCode() {
        GoogleSsoConfigRequest request1 = GoogleSsoConfigRequest.builder()
                .authProtocol("oauth2")
                .clientId("client-id")
                .idpUrl("https://example.com")
                .build();
        GoogleSsoConfigRequest request2 = GoogleSsoConfigRequest.builder()
                .authProtocol("oauth2")
                .clientId("client-id")
                .idpUrl("https://example.com")
                .build();
        GoogleSsoConfigRequest request3 = GoogleSsoConfigRequest.builder()
                .authProtocol("oidc")
                .clientId("client-id")
                .idpUrl("https://example.com")
                .build();

        assertEquals(request1, request2);
        assertEquals(request1.hashCode(), request2.hashCode());
        assertNotEquals(request1, request3);
    }

    @Test
    @DisplayName("Test GoogleSsoConfigRequest - ToString")
    void testToString() {
        request.setAuthProtocol("oauth2");
        request.setClientId("client-id");
        String toString = request.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("oauth2") || toString.contains("client-id"));
    }

    @Test
    @DisplayName("Test GoogleSsoConfigRequest - Null values")
    void testNullValues() {
        request.setAuthProtocol(null);
        request.setClientId(null);
        request.setClientSecret(null);
        request.setIdpUrl(null);
        request.setRedirectUrl(null);
        request.setTenantId(null);

        assertNull(request.getAuthProtocol());
        assertNull(request.getClientId());
        assertNull(request.getClientSecret());
        assertNull(request.getIdpUrl());
        assertNull(request.getRedirectUrl());
        assertNull(request.getTenantId());
    }
    
    @Test
    @DisplayName("Test GoogleSsoConfigRequest - Empty string values")
    void testEmptyStringValues() {
        request.setAuthProtocol("");
        request.setClientId("");
        request.setClientSecret("");
        request.setIdpUrl("");
        request.setRedirectUrl("");
        request.setTenantId("");

        assertEquals("", request.getAuthProtocol());
        assertEquals("", request.getClientId());
        assertEquals("", request.getClientSecret());
        assertEquals("", request.getIdpUrl());
        assertEquals("", request.getRedirectUrl());
        assertEquals("", request.getTenantId());
    }
    
    @Test
    @DisplayName("Test GoogleSsoConfigRequest - Whitespace values")
    void testWhitespaceValues() {
        request.setAuthProtocol("   ");
        request.setClientId("   ");
        request.setClientSecret("   ");
        request.setIdpUrl("   ");
        request.setRedirectUrl("   ");
        request.setTenantId("   ");

        assertEquals("   ", request.getAuthProtocol());
        assertEquals("   ", request.getClientId());
        assertEquals("   ", request.getClientSecret());
        assertEquals("   ", request.getIdpUrl());
        assertEquals("   ", request.getRedirectUrl());
        assertEquals("   ", request.getTenantId());
    }
    
    @Test
    @DisplayName("Test GoogleSsoConfigRequest - Validation: Empty auth protocol")
    void testValidation_EmptyAuthProtocol() {
        request.setAuthProtocol("");
        request.setClientId("client-id");
        request.setClientSecret("secret");
        request.setIdpUrl("https://example.com");
        request.setRedirectUrl("https://example.com/callback");
        Set<ConstraintViolation<GoogleSsoConfigRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("authProtocol")));
    }
    
    @Test
    @DisplayName("Test GoogleSsoConfigRequest - Validation: Whitespace auth protocol")
    void testValidation_WhitespaceAuthProtocol() {
        request.setAuthProtocol("   ");
        request.setClientId("client-id");
        request.setClientSecret("secret");
        request.setIdpUrl("https://example.com");
        request.setRedirectUrl("https://example.com/callback");
        Set<ConstraintViolation<GoogleSsoConfigRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("authProtocol")));
    }
    
    @Test
    @DisplayName("Test GoogleSsoConfigRequest - Validation: Empty client ID")
    void testValidation_EmptyClientId() {
        request.setAuthProtocol("oauth2");
        request.setClientId("");
        request.setClientSecret("secret");
        request.setIdpUrl("https://example.com");
        request.setRedirectUrl("https://example.com/callback");
        Set<ConstraintViolation<GoogleSsoConfigRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("clientId")));
    }
    
    @Test
    @DisplayName("Test GoogleSsoConfigRequest - Validation: Empty client secret")
    void testValidation_EmptyClientSecret() {
        request.setAuthProtocol("oauth2");
        request.setClientId("client-id");
        request.setClientSecret("");
        request.setIdpUrl("https://example.com");
        request.setRedirectUrl("https://example.com/callback");
        Set<ConstraintViolation<GoogleSsoConfigRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("clientSecret")));
    }
    
    @Test
    @DisplayName("Test GoogleSsoConfigRequest - Validation: Empty IdP URL")
    void testValidation_EmptyIdpUrl() {
        request.setAuthProtocol("oauth2");
        request.setClientId("client-id");
        request.setClientSecret("secret");
        request.setIdpUrl("");
        request.setRedirectUrl("https://example.com/callback");
        Set<ConstraintViolation<GoogleSsoConfigRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("idpUrl")));
    }
    
    @Test
    @DisplayName("Test GoogleSsoConfigRequest - Validation: Empty redirect URL")
    void testValidation_EmptyRedirectUrl() {
        request.setAuthProtocol("oauth2");
        request.setClientId("client-id");
        request.setClientSecret("secret");
        request.setIdpUrl("https://example.com");
        request.setRedirectUrl("");
        Set<ConstraintViolation<GoogleSsoConfigRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("redirectUrl")));
    }
    
    @Test
    @DisplayName("Test GoogleSsoConfigRequest - Validation: Case insensitive auth protocol")
    void testValidation_CaseInsensitiveAuthProtocol() {
        request.setAuthProtocol("OAUTH2");
        request.setClientId("client-id");
        request.setClientSecret("secret");
        request.setIdpUrl("https://example.com");
        request.setRedirectUrl("https://example.com/callback");
        Set<ConstraintViolation<GoogleSsoConfigRequest>> violations = validator.validate(request);
        // Pattern is case-sensitive, so OAUTH2 should fail
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("authProtocol")));
    }
    
    @Test
    @DisplayName("Test GoogleSsoConfigRequest - Validation: OIDC protocol")
    void testValidation_OidcProtocol() {
        request.setAuthProtocol("oidc");
        request.setClientId("client-id");
        request.setClientSecret("secret");
        request.setIdpUrl("https://example.com");
        request.setRedirectUrl("https://example.com/callback");
        Set<ConstraintViolation<GoogleSsoConfigRequest>> violations = validator.validate(request);
        assertFalse(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("authProtocol")));
    }
    
    @Test
    @DisplayName("Test GoogleSsoConfigRequest - Tenant ID optional")
    void testTenantIdOptional() {
        request.setAuthProtocol("oauth2");
        request.setClientId("client-id");
        request.setClientSecret("secret");
        request.setIdpUrl("https://example.com");
        request.setRedirectUrl("https://example.com/callback");
        request.setTenantId(null);
        
        Set<ConstraintViolation<GoogleSsoConfigRequest>> violations = validator.validate(request);
        // Tenant ID is optional, so no violation should occur
        assertFalse(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("tenantId")));
    }
    
    @Test
    @DisplayName("Test GoogleSsoConfigRequest - All fields with valid values")
    void testAllFieldsWithValidValues() {
        request.setAuthProtocol("oauth2");
        request.setClientId("123456789-abcdefghijklmnop.apps.googleusercontent.com");
        request.setClientSecret("GOCSPX-secret123");
        request.setIdpUrl("https://accounts.google.com/o/oauth2/v2/auth");
        request.setRedirectUrl("https://example.com/auth/callback/google");
        request.setTenantId("optional-tenant-id");
        
        assertEquals("oauth2", request.getAuthProtocol());
        assertEquals("123456789-abcdefghijklmnop.apps.googleusercontent.com", request.getClientId());
        assertEquals("GOCSPX-secret123", request.getClientSecret());
        assertEquals("https://accounts.google.com/o/oauth2/v2/auth", request.getIdpUrl());
        assertEquals("https://example.com/auth/callback/google", request.getRedirectUrl());
        assertEquals("optional-tenant-id", request.getTenantId());
    }
    
    @Test
    @DisplayName("Test GoogleSsoConfigRequest - Validation: All valid fields")
    void testValidation_AllValidFields() {
        request.setAuthProtocol("oauth2");
        request.setClientId("client-id");
        request.setClientSecret("secret");
        request.setIdpUrl("https://example.com");
        request.setRedirectUrl("https://example.com/callback");
        request.setTenantId("tenant-id");
        
        Set<ConstraintViolation<GoogleSsoConfigRequest>> violations = validator.validate(request);
        assertTrue(violations.isEmpty());
    }
}

