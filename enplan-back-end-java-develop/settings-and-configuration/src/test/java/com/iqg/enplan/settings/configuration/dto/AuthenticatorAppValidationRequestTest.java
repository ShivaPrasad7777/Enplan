package com.iqg.enplan.settings.configuration.dto;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.Set;
import java.util.function.Consumer;

import static org.junit.jupiter.api.Assertions.*;

class AuthenticatorAppValidationRequestTest {

    private Validator validator;
    private AuthenticatorAppValidationRequest request;

    @BeforeEach
    void setUp() {
        ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
        request = new AuthenticatorAppValidationRequest();
    }

    @Test
    @DisplayName("Test default constructor")
    void testDefaultConstructor() {
        assertNotNull(request);
        assertNull(request.getProviderId());
        assertNull(request.getClientId());
        assertNull(request.getClientSecret());
        assertNull(request.getIdpUrl());
        assertNull(request.getRedirectUrl());
        assertNull(request.getTenantId());
        assertNull(request.getAuthProtocol());
        assertNull(request.getUserEmail());
        // Test default values from @Builder.Default
        assertTrue(request.isTestConnection());
        assertTrue(request.isValidateRedirectUri());
        assertTrue(request.isCheckEndpointAvailability());
        assertEquals(30, request.getValidationTimeout());
    }

    @Test
    @DisplayName("Test builder with all fields")
    void testBuilder() {
        AuthenticatorAppValidationRequest request = AuthenticatorAppValidationRequest.builder()
                .providerId(1L)
                .clientId("client-id-1234567890")
                .clientSecret("client-secret-1234567890")
                .idpUrl("https://login.microsoftonline.com/tenant-id")
                .redirectUrl("https://example.com/callback")
                .tenantId("tenant-123")
                .authProtocol("oauth2")
                .userEmail("user@example.com")
                .testConnection(false)
                .validateRedirectUri(false)
                .checkEndpointAvailability(false)
                .validationTimeout(60)
                .build();

        assertEquals(1L, request.getProviderId());
        assertEquals("client-id-1234567890", request.getClientId());
        assertEquals("client-secret-1234567890", request.getClientSecret());
        assertEquals("https://login.microsoftonline.com/tenant-id", request.getIdpUrl());
        assertEquals("https://example.com/callback", request.getRedirectUrl());
        assertEquals("tenant-123", request.getTenantId());
        assertEquals("oauth2", request.getAuthProtocol());
        assertEquals("user@example.com", request.getUserEmail());
        assertFalse(request.isTestConnection());
        assertFalse(request.isValidateRedirectUri());
        assertFalse(request.isCheckEndpointAvailability());
        assertEquals(60, request.getValidationTimeout());
    }

    @Test
    @DisplayName("Test builder with default values")
    void testBuilderWithDefaults() {
        AuthenticatorAppValidationRequest request = AuthenticatorAppValidationRequest.builder()
                .providerId(1L)
                .clientId("client-id-1234567890")
                .clientSecret("client-secret-1234567890")
                .idpUrl("https://login.microsoftonline.com")
                .redirectUrl("https://example.com/callback")
                .authProtocol("oauth2")
                .userEmail("user@example.com")
                .build();

        // Verify default values are applied
        assertTrue(request.isTestConnection());
        assertTrue(request.isValidateRedirectUri());
        assertTrue(request.isCheckEndpointAvailability());
        assertEquals(30, request.getValidationTimeout());
    }

    @Test
    @DisplayName("Test all-args constructor")
    void testAllArgsConstructor() {
        AuthenticatorAppValidationRequest request = new AuthenticatorAppValidationRequest(
                1L,
                "client-id-1234567890",
                "client-secret-1234567890",
                "https://login.microsoftonline.com",
                "https://example.com/callback",
                "tenant-123",
                "oauth2",
                "user@example.com",
                false,
                false,
                false,
                60
        );

        assertEquals(1L, request.getProviderId());
        assertEquals("client-id-1234567890", request.getClientId());
        assertEquals("client-secret-1234567890", request.getClientSecret());
        assertEquals("https://login.microsoftonline.com", request.getIdpUrl());
        assertEquals("https://example.com/callback", request.getRedirectUrl());
        assertEquals("tenant-123", request.getTenantId());
        assertEquals("oauth2", request.getAuthProtocol());
        assertEquals("user@example.com", request.getUserEmail());
        assertFalse(request.isTestConnection());
        assertFalse(request.isValidateRedirectUri());
        assertFalse(request.isCheckEndpointAvailability());
        assertEquals(60, request.getValidationTimeout());
    }

    @Test
    @DisplayName("Test setters and getters")
    void testSettersAndGetters() {
        request.setProviderId(1L);
        request.setClientId("client-id-1234567890");
        request.setClientSecret("client-secret-1234567890");
        request.setIdpUrl("https://login.microsoftonline.com");
        request.setRedirectUrl("https://example.com/callback");
        request.setTenantId("tenant-123");
        request.setAuthProtocol("oidc");
        request.setUserEmail("user@example.com");
        request.setTestConnection(false);
        request.setValidateRedirectUri(false);
        request.setCheckEndpointAvailability(false);
        request.setValidationTimeout(45);

        assertEquals(1L, request.getProviderId());
        assertEquals("client-id-1234567890", request.getClientId());
        assertEquals("client-secret-1234567890", request.getClientSecret());
        assertEquals("https://login.microsoftonline.com", request.getIdpUrl());
        assertEquals("https://example.com/callback", request.getRedirectUrl());
        assertEquals("tenant-123", request.getTenantId());
        assertEquals("oidc", request.getAuthProtocol());
        assertEquals("user@example.com", request.getUserEmail());
        assertFalse(request.isTestConnection());
        assertFalse(request.isValidateRedirectUri());
        assertFalse(request.isCheckEndpointAvailability());
        assertEquals(45, request.getValidationTimeout());
    }

    @Test
    @DisplayName("Test validation - provider ID is required")
    void testValidation_ProviderIdRequired() {
        Set<ConstraintViolation<AuthenticatorAppValidationRequest>> violations = validator.validate(request);
        assertTrue(violations.size() >= 1);
        assertTrue(violations.stream().anyMatch(v -> v.getPropertyPath().toString().equals("providerId")));
    }

    @Test
    @DisplayName("Test validation - client ID is required")
    void testValidation_ClientIdRequired() {
        request.setProviderId(1L);
        Set<ConstraintViolation<AuthenticatorAppValidationRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> v.getPropertyPath().toString().equals("clientId")));
    }

    @Test
    @DisplayName("Test validation - client ID min length")
    void testValidation_ClientIdMinLength() {
        request.setProviderId(1L);
        request.setClientId("short");
        request.setClientSecret("client-secret-1234567890");
        request.setIdpUrl("https://login.microsoftonline.com");
        request.setRedirectUrl("https://example.com/callback");
        request.setAuthProtocol("oauth2");
        request.setUserEmail("user@example.com");
        Set<ConstraintViolation<AuthenticatorAppValidationRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("clientId") && 
            v.getMessage().contains("10")));
    }

    @Test
    @DisplayName("Test validation - client ID max length")
    void testValidation_ClientIdMaxLength() {
        request.setProviderId(1L);
        request.setClientId("a".repeat(501));
        request.setClientSecret("client-secret-1234567890");
        request.setIdpUrl("https://login.microsoftonline.com");
        request.setRedirectUrl("https://example.com/callback");
        request.setAuthProtocol("oauth2");
        request.setUserEmail("user@example.com");
        Set<ConstraintViolation<AuthenticatorAppValidationRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("clientId") && 
            v.getMessage().contains("500")));
    }

    @Test
    @DisplayName("Test validation - client ID valid length")
    void testValidation_ClientIdValidLength() {
        request.setProviderId(1L);
        request.setClientId("client-id-1234567890");
        request.setClientSecret("client-secret-1234567890");
        request.setIdpUrl("https://login.microsoftonline.com");
        request.setRedirectUrl("https://example.com/callback");
        request.setAuthProtocol("oauth2");
        request.setUserEmail("user@example.com");
        Set<ConstraintViolation<AuthenticatorAppValidationRequest>> violations = validator.validate(request);
        assertFalse(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("clientId") && 
            v.getMessage().contains("10") || v.getMessage().contains("500")));
    }

    @Test
    @DisplayName("Test validation - client secret is required")
    void testValidation_ClientSecretRequired() {
        request.setProviderId(1L);
        request.setClientId("client-id-1234567890");
        Set<ConstraintViolation<AuthenticatorAppValidationRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> v.getPropertyPath().toString().equals("clientSecret")));
    }

    @Test
    @DisplayName("Test validation - client secret min length")
    void testValidation_ClientSecretMinLength() {
        request.setProviderId(1L);
        request.setClientId("client-id-1234567890");
        request.setClientSecret("short");
        request.setIdpUrl("https://login.microsoftonline.com");
        request.setRedirectUrl("https://example.com/callback");
        request.setAuthProtocol("oauth2");
        request.setUserEmail("user@example.com");
        Set<ConstraintViolation<AuthenticatorAppValidationRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("clientSecret") && 
            v.getMessage().contains("10")));
    }

    @Test
    @DisplayName("Test validation - client secret max length")
    void testValidation_ClientSecretMaxLength() {
        request.setProviderId(1L);
        request.setClientId("client-id-1234567890");
        request.setClientSecret("a".repeat(501));
        request.setIdpUrl("https://login.microsoftonline.com");
        request.setRedirectUrl("https://example.com/callback");
        request.setAuthProtocol("oauth2");
        request.setUserEmail("user@example.com");
        Set<ConstraintViolation<AuthenticatorAppValidationRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("clientSecret") && 
            v.getMessage().contains("500")));
    }

    @Test
    @DisplayName("Test validation - IdP URL is required")
    void testValidation_IdpUrlRequired() {
        request.setProviderId(1L);
        request.setClientId("client-id-1234567890");
        request.setClientSecret("client-secret-1234567890");
        Set<ConstraintViolation<AuthenticatorAppValidationRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> v.getPropertyPath().toString().equals("idpUrl")));
    }

    @Test
    @DisplayName("Test validation - IdP URL pattern")
    void testValidation_IdpUrlPattern() {
        request.setProviderId(1L);
        request.setClientId("client-id-1234567890");
        request.setClientSecret("client-secret-1234567890");
        request.setIdpUrl("invalid-url");
        request.setRedirectUrl("https://example.com/callback");
        request.setAuthProtocol("oauth2");
        request.setUserEmail("user@example.com");
        Set<ConstraintViolation<AuthenticatorAppValidationRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> v.getPropertyPath().toString().equals("idpUrl")));
    }

    @Test
    @DisplayName("Test validation - valid IdP URL")
    void testValidation_ValidIdpUrl() {
        request.setProviderId(1L);
        request.setClientId("client-id-1234567890");
        request.setClientSecret("client-secret-1234567890");
        request.setIdpUrl("https://login.microsoftonline.com");
        request.setRedirectUrl("https://example.com/callback");
        request.setAuthProtocol("oauth2");
        request.setUserEmail("user@example.com");
        Set<ConstraintViolation<AuthenticatorAppValidationRequest>> violations = validator.validate(request);
        assertFalse(violations.stream().anyMatch(v -> v.getPropertyPath().toString().equals("idpUrl")));
    }

    @Test
    @DisplayName("Test validation - IdP URL with HTTP")
    void testValidation_IdpUrlWithHttp() {
        request.setProviderId(1L);
        request.setClientId("client-id-1234567890");
        request.setClientSecret("client-secret-1234567890");
        request.setIdpUrl("http://login.microsoftonline.com");
        request.setRedirectUrl("https://example.com/callback");
        request.setAuthProtocol("oauth2");
        request.setUserEmail("user@example.com");
        Set<ConstraintViolation<AuthenticatorAppValidationRequest>> violations = validator.validate(request);
        assertFalse(violations.stream().anyMatch(v -> v.getPropertyPath().toString().equals("idpUrl")));
    }

    @Test
    @DisplayName("Test validation - redirect URL is required")
    void testValidation_RedirectUrlRequired() {
        request.setProviderId(1L);
        request.setClientId("client-id-1234567890");
        request.setClientSecret("client-secret-1234567890");
        request.setIdpUrl("https://login.microsoftonline.com");
        Set<ConstraintViolation<AuthenticatorAppValidationRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> v.getPropertyPath().toString().equals("redirectUrl")));
    }

    @Test
    @DisplayName("Test validation - redirect URL pattern")
    void testValidation_RedirectUrlPattern() {
        request.setProviderId(1L);
        request.setClientId("client-id-1234567890");
        request.setClientSecret("client-secret-1234567890");
        request.setIdpUrl("https://login.microsoftonline.com");
        request.setRedirectUrl("invalid-uri");
        request.setAuthProtocol("oauth2");
        request.setUserEmail("user@example.com");
        Set<ConstraintViolation<AuthenticatorAppValidationRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> v.getPropertyPath().toString().equals("redirectUrl")));
    }

    @Test
    @DisplayName("Test validation - valid redirect URL")
    void testValidation_ValidRedirectUrl() {
        request.setProviderId(1L);
        request.setClientId("client-id-1234567890");
        request.setClientSecret("client-secret-1234567890");
        request.setIdpUrl("https://login.microsoftonline.com");
        request.setRedirectUrl("https://example.com/callback");
        request.setAuthProtocol("oauth2");
        request.setUserEmail("user@example.com");
        Set<ConstraintViolation<AuthenticatorAppValidationRequest>> violations = validator.validate(request);
        assertFalse(violations.stream().anyMatch(v -> v.getPropertyPath().toString().equals("redirectUrl")));
    }

    @Test
    @DisplayName("Test validation - auth protocol is required")
    void testValidation_AuthProtocolRequired() {
        request.setProviderId(1L);
        request.setClientId("client-id-1234567890");
        request.setClientSecret("client-secret-1234567890");
        request.setIdpUrl("https://login.microsoftonline.com");
        request.setRedirectUrl("https://example.com/callback");
        Set<ConstraintViolation<AuthenticatorAppValidationRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> v.getPropertyPath().toString().equals("authProtocol")));
    }

    @Test
    @DisplayName("Test validation - auth protocol pattern")
    void testValidation_AuthProtocolPattern() {
        request.setProviderId(1L);
        request.setClientId("client-id-1234567890");
        request.setClientSecret("client-secret-1234567890");
        request.setIdpUrl("https://login.microsoftonline.com");
        request.setRedirectUrl("https://example.com/callback");
        request.setAuthProtocol("invalid");
        request.setUserEmail("user@example.com");
        Set<ConstraintViolation<AuthenticatorAppValidationRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> v.getPropertyPath().toString().equals("authProtocol")));
    }

    @Test
    @DisplayName("Test validation - valid auth protocols")
    void testValidation_ValidAuthProtocols() {
        String[] validProtocols = {"oauth2", "oidc"};
        for (String protocol : validProtocols) {
            request.setProviderId(1L);
            request.setClientId("client-id-1234567890");
            request.setClientSecret("client-secret-1234567890");
            request.setIdpUrl("https://login.microsoftonline.com");
            request.setRedirectUrl("https://example.com/callback");
            request.setAuthProtocol(protocol);
            request.setUserEmail("user@example.com");
            Set<ConstraintViolation<AuthenticatorAppValidationRequest>> violations = validator.validate(request);
            assertFalse(violations.stream().anyMatch(v -> v.getPropertyPath().toString().equals("authProtocol")));
        }
    }

    @Test
    @DisplayName("Test validation - user email is required")
    void testValidation_UserEmailRequired() {
        request.setProviderId(1L);
        request.setClientId("client-id-1234567890");
        request.setClientSecret("client-secret-1234567890");
        request.setIdpUrl("https://login.microsoftonline.com");
        request.setRedirectUrl("https://example.com/callback");
        request.setAuthProtocol("oauth2");
        Set<ConstraintViolation<AuthenticatorAppValidationRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> v.getPropertyPath().toString().equals("userEmail")));
    }

    @Test
    @DisplayName("Test validation - user email not blank")
    void testValidation_UserEmailNotBlank() {
        request.setProviderId(1L);
        request.setClientId("client-id-1234567890");
        request.setClientSecret("client-secret-1234567890");
        request.setIdpUrl("https://login.microsoftonline.com");
        request.setRedirectUrl("https://example.com/callback");
        request.setAuthProtocol("oauth2");
        request.setUserEmail("");
        Set<ConstraintViolation<AuthenticatorAppValidationRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> v.getPropertyPath().toString().equals("userEmail")));
    }

    @Test
    @DisplayName("Test validation - user email format")
    void testValidation_UserEmailFormat() {
        request.setProviderId(1L);
        request.setClientId("client-id-1234567890");
        request.setClientSecret("client-secret-1234567890");
        request.setIdpUrl("https://login.microsoftonline.com");
        request.setRedirectUrl("https://example.com/callback");
        request.setAuthProtocol("oauth2");
        request.setUserEmail("invalid-email");
        Set<ConstraintViolation<AuthenticatorAppValidationRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> v.getPropertyPath().toString().equals("userEmail")));
    }

    @Test
    @DisplayName("Test validation - valid user email")
    void testValidation_ValidUserEmail() {
        request.setProviderId(1L);
        request.setClientId("client-id-1234567890");
        request.setClientSecret("client-secret-1234567890");
        request.setIdpUrl("https://login.microsoftonline.com");
        request.setRedirectUrl("https://example.com/callback");
        request.setAuthProtocol("oauth2");
        request.setUserEmail("user@example.com");
        Set<ConstraintViolation<AuthenticatorAppValidationRequest>> violations = validator.validate(request);
        assertFalse(violations.stream().anyMatch(v -> v.getPropertyPath().toString().equals("userEmail")));
    }

    @Test
    @DisplayName("Test validation - valid request")
    void testValidation_ValidRequest() {
        request.setProviderId(1L);
        request.setClientId("client-id-1234567890");
        request.setClientSecret("client-secret-1234567890");
        request.setIdpUrl("https://login.microsoftonline.com");
        request.setRedirectUrl("https://example.com/callback");
        request.setAuthProtocol("oauth2");
        request.setUserEmail("user@example.com");
        Set<ConstraintViolation<AuthenticatorAppValidationRequest>> violations = validator.validate(request);
        assertTrue(violations.isEmpty());
    }

    @Test
    @DisplayName("Test equals and hashCode - same objects")
    void testEqualsAndHashCode_SameObjects() {
        AuthenticatorAppValidationRequest request1 = AuthenticatorAppValidationRequest.builder()
                .providerId(1L)
                .clientId("client-id-1234567890")
                .clientSecret("client-secret-1234567890")
                .idpUrl("https://login.microsoftonline.com")
                .redirectUrl("https://example.com/callback")
                .authProtocol("oauth2")
                .userEmail("user@example.com")
                .testConnection(true)
                .validateRedirectUri(true)
                .checkEndpointAvailability(true)
                .validationTimeout(30)
                .build();
        
        AuthenticatorAppValidationRequest request2 = AuthenticatorAppValidationRequest.builder()
                .providerId(1L)
                .clientId("client-id-1234567890")
                .clientSecret("client-secret-1234567890")
                .idpUrl("https://login.microsoftonline.com")
                .redirectUrl("https://example.com/callback")
                .authProtocol("oauth2")
                .userEmail("user@example.com")
                .testConnection(true)
                .validateRedirectUri(true)
                .checkEndpointAvailability(true)
                .validationTimeout(30)
                .build();

        assertEquals(request1, request2);
        assertEquals(request1.hashCode(), request2.hashCode());
    }

    @Test
    @DisplayName("Test equals and hashCode - different objects")
    void testEqualsAndHashCode_DifferentObjects() {
        AuthenticatorAppValidationRequest request1 = AuthenticatorAppValidationRequest.builder()
                .providerId(1L)
                .clientId("client-id-1234567890")
                .clientSecret("client-secret-1234567890")
                .idpUrl("https://login.microsoftonline.com")
                .redirectUrl("https://example.com/callback")
                .authProtocol("oauth2")
                .userEmail("user@example.com")
                .build();
        
        AuthenticatorAppValidationRequest request2 = AuthenticatorAppValidationRequest.builder()
                .providerId(2L)
                .clientId("client-id-1234567890")
                .clientSecret("client-secret-1234567890")
                .idpUrl("https://login.microsoftonline.com")
                .redirectUrl("https://example.com/callback")
                .authProtocol("oauth2")
                .userEmail("user@example.com")
                .build();

        assertNotEquals(request1, request2);
    }

    @Test
    @DisplayName("Test equals - null comparison")
    void testEquals_NullComparison() {
        AuthenticatorAppValidationRequest request1 = AuthenticatorAppValidationRequest.builder()
                .providerId(1L)
                .clientId("client-id-1234567890")
                .clientSecret("client-secret-1234567890")
                .idpUrl("https://login.microsoftonline.com")
                .redirectUrl("https://example.com/callback")
                .authProtocol("oauth2")
                .userEmail("user@example.com")
                .build();

        assertNotEquals(request1, null);
    }

    @Test
    @DisplayName("Test equals - different type")
    void testEquals_DifferentType() {
        AuthenticatorAppValidationRequest request1 = AuthenticatorAppValidationRequest.builder()
                .providerId(1L)
                .clientId("client-id-1234567890")
                .clientSecret("client-secret-1234567890")
                .idpUrl("https://login.microsoftonline.com")
                .redirectUrl("https://example.com/callback")
                .authProtocol("oauth2")
                .userEmail("user@example.com")
                .build();

        assertNotEquals(request1, new Object());
    }

    @Test
    @DisplayName("Test equals - all fields different")
    void testEquals_AllFieldsDifferent() {
        AuthenticatorAppValidationRequest request1 = AuthenticatorAppValidationRequest.builder()
                .providerId(1L)
                .clientId("client-id-1234567890")
                .clientSecret("client-secret-1234567890")
                .idpUrl("https://login.microsoftonline.com")
                .redirectUrl("https://example.com/callback")
                .authProtocol("oauth2")
                .userEmail("user@example.com")
                .testConnection(true)
                .validateRedirectUri(true)
                .checkEndpointAvailability(true)
                .validationTimeout(30)
                .build();
        
        AuthenticatorAppValidationRequest request2 = AuthenticatorAppValidationRequest.builder()
                .providerId(2L)
                .clientId("different-client-id-1234567890")
                .clientSecret("different-client-secret-1234567890")
                .idpUrl("https://different.microsoftonline.com")
                .redirectUrl("https://different.com/callback")
                .authProtocol("oidc")
                .userEmail("different@example.com")
                .testConnection(false)
                .validateRedirectUri(false)
                .checkEndpointAvailability(false)
                .validationTimeout(60)
                .build();

        assertNotEquals(request1, request2);
    }

    @Test
    @DisplayName("Test equals - null fields")
    void testEquals_NullFields() {
        AuthenticatorAppValidationRequest request1 = new AuthenticatorAppValidationRequest();
        AuthenticatorAppValidationRequest request2 = new AuthenticatorAppValidationRequest();

        assertEquals(request1, request2);
        assertEquals(request1.hashCode(), request2.hashCode());
    }

    @Test
    @DisplayName("Test equals - one null field")
    void testEquals_OneNullField() {
        AuthenticatorAppValidationRequest request1 = AuthenticatorAppValidationRequest.builder()
                .providerId(1L)
                .clientId("client-id-1234567890")
                .clientSecret("client-secret-1234567890")
                .idpUrl("https://login.microsoftonline.com")
                .redirectUrl("https://example.com/callback")
                .authProtocol("oauth2")
                .userEmail("user@example.com")
                .build();
        
        AuthenticatorAppValidationRequest request2 = AuthenticatorAppValidationRequest.builder()
                .providerId(null)
                .clientId("client-id-1234567890")
                .clientSecret("client-secret-1234567890")
                .idpUrl("https://login.microsoftonline.com")
                .redirectUrl("https://example.com/callback")
                .authProtocol("oauth2")
                .userEmail("user@example.com")
                .build();

        assertNotEquals(request1, request2);
    }

    @Test
    @DisplayName("Test equals - both null for same field")
    void testEquals_BothNullForSameField() {
        AuthenticatorAppValidationRequest request1 = AuthenticatorAppValidationRequest.builder()
                .providerId(1L)
                .clientId(null)
                .clientSecret("client-secret-1234567890")
                .idpUrl("https://login.microsoftonline.com")
                .redirectUrl("https://example.com/callback")
                .authProtocol("oauth2")
                .userEmail("user@example.com")
                .build();
        
        AuthenticatorAppValidationRequest request2 = AuthenticatorAppValidationRequest.builder()
                .providerId(1L)
                .clientId(null)
                .clientSecret("client-secret-1234567890")
                .idpUrl("https://login.microsoftonline.com")
                .redirectUrl("https://example.com/callback")
                .authProtocol("oauth2")
                .userEmail("user@example.com")
                .build();

        assertEquals(request1, request2);
        assertEquals(request1.hashCode(), request2.hashCode());
    }

    @Test
    @DisplayName("Test equals - boolean fields")
    void testEquals_BooleanFields() {
        AuthenticatorAppValidationRequest request1 = AuthenticatorAppValidationRequest.builder()
                .providerId(1L)
                .clientId("client-id-1234567890")
                .clientSecret("client-secret-1234567890")
                .idpUrl("https://login.microsoftonline.com")
                .redirectUrl("https://example.com/callback")
                .authProtocol("oauth2")
                .userEmail("user@example.com")
                .testConnection(true)
                .build();
        
        AuthenticatorAppValidationRequest request2 = AuthenticatorAppValidationRequest.builder()
                .providerId(1L)
                .clientId("client-id-1234567890")
                .clientSecret("client-secret-1234567890")
                .idpUrl("https://login.microsoftonline.com")
                .redirectUrl("https://example.com/callback")
                .authProtocol("oauth2")
                .userEmail("user@example.com")
                .testConnection(false)
                .build();

        assertNotEquals(request1, request2);
    }

    @Test
    @DisplayName("Test equals - integer field")
    void testEquals_IntegerField() {
        AuthenticatorAppValidationRequest request1 = AuthenticatorAppValidationRequest.builder()
                .providerId(1L)
                .clientId("client-id-1234567890")
                .clientSecret("client-secret-1234567890")
                .idpUrl("https://login.microsoftonline.com")
                .redirectUrl("https://example.com/callback")
                .authProtocol("oauth2")
                .userEmail("user@example.com")
                .validationTimeout(30)
                .build();
        
        AuthenticatorAppValidationRequest request2 = AuthenticatorAppValidationRequest.builder()
                .providerId(1L)
                .clientId("client-id-1234567890")
                .clientSecret("client-secret-1234567890")
                .idpUrl("https://login.microsoftonline.com")
                .redirectUrl("https://example.com/callback")
                .authProtocol("oauth2")
                .userEmail("user@example.com")
                .validationTimeout(60)
                .build();

        assertNotEquals(request1, request2);
    }

    @Test
    @DisplayName("Test equals - null integer field")
    void testEquals_NullIntegerField() {
        AuthenticatorAppValidationRequest request1 = AuthenticatorAppValidationRequest.builder()
                .providerId(1L)
                .clientId("client-id-1234567890")
                .clientSecret("client-secret-1234567890")
                .idpUrl("https://login.microsoftonline.com")
                .redirectUrl("https://example.com/callback")
                .authProtocol("oauth2")
                .userEmail("user@example.com")
                .validationTimeout(null)
                .build();
        
        AuthenticatorAppValidationRequest request2 = AuthenticatorAppValidationRequest.builder()
                .providerId(1L)
                .clientId("client-id-1234567890")
                .clientSecret("client-secret-1234567890")
                .idpUrl("https://login.microsoftonline.com")
                .redirectUrl("https://example.com/callback")
                .authProtocol("oauth2")
                .userEmail("user@example.com")
                .validationTimeout(null)
                .build();

        assertEquals(request1, request2);
        assertEquals(request1.hashCode(), request2.hashCode());
    }

    @Test
    @DisplayName("Test equals - exhaustive field coverage")
    void testEquals_ExhaustiveFieldCoverage() {
        AuthenticatorAppValidationRequest base = AuthenticatorAppValidationRequest.builder()
                .providerId(1L)
                .clientId("client-id-1234567890")
                .clientSecret("client-secret-1234567890")
                .idpUrl("https://login.microsoftonline.com")
                .redirectUrl("https://example.com/callback")
                .authProtocol("oauth2")
                .userEmail("user@example.com")
                .testConnection(true)
                .validateRedirectUri(true)
                .checkEndpointAvailability(true)
                .validationTimeout(30)
                .build();

        // Test each field individually
        assertNotEquals(base, copyRequest(base, r -> r.setProviderId(2L)));
        assertNotEquals(base, copyRequest(base, r -> r.setClientId("different")));
        assertNotEquals(base, copyRequest(base, r -> r.setClientSecret("different")));
        assertNotEquals(base, copyRequest(base, r -> r.setIdpUrl("https://different.com")));
        assertNotEquals(base, copyRequest(base, r -> r.setRedirectUrl("https://different.com")));
        assertNotEquals(base, copyRequest(base, r -> r.setAuthProtocol("oidc")));
        assertNotEquals(base, copyRequest(base, r -> r.setUserEmail("different@example.com")));
        assertNotEquals(base, copyRequest(base, r -> r.setTestConnection(false)));
        assertNotEquals(base, copyRequest(base, r -> r.setValidateRedirectUri(false)));
        assertNotEquals(base, copyRequest(base, r -> r.setCheckEndpointAvailability(false)));
        assertNotEquals(base, copyRequest(base, r -> r.setValidationTimeout(60)));

        // Test null vs non-null
        assertNotEquals(base, copyRequest(base, r -> r.setProviderId(null)));
        assertNotEquals(base, copyRequest(base, r -> r.setClientId(null)));
        assertNotEquals(base, copyRequest(base, r -> r.setClientSecret(null)));
        assertNotEquals(base, copyRequest(base, r -> r.setIdpUrl(null)));
        assertNotEquals(base, copyRequest(base, r -> r.setRedirectUrl(null)));
        assertNotEquals(base, copyRequest(base, r -> r.setAuthProtocol(null)));
        assertNotEquals(base, copyRequest(base, r -> r.setUserEmail(null)));
        assertNotEquals(base, copyRequest(base, r -> r.setValidationTimeout(null)));
    }

    @Test
    @DisplayName("Test hashCode - consistency")
    void testHashCode_Consistency() {
        AuthenticatorAppValidationRequest request1 = AuthenticatorAppValidationRequest.builder()
                .providerId(1L)
                .clientId("client-id-1234567890")
                .clientSecret("client-secret-1234567890")
                .idpUrl("https://login.microsoftonline.com")
                .redirectUrl("https://example.com/callback")
                .authProtocol("oauth2")
                .userEmail("user@example.com")
                .build();

        int hashCode1 = request1.hashCode();
        int hashCode2 = request1.hashCode();
        assertEquals(hashCode1, hashCode2);
    }

    @Test
    @DisplayName("Test hashCode - equal objects have same hashCode")
    void testHashCode_EqualObjects() {
        AuthenticatorAppValidationRequest request1 = AuthenticatorAppValidationRequest.builder()
                .providerId(1L)
                .clientId("client-id-1234567890")
                .clientSecret("client-secret-1234567890")
                .idpUrl("https://login.microsoftonline.com")
                .redirectUrl("https://example.com/callback")
                .authProtocol("oauth2")
                .userEmail("user@example.com")
                .build();
        
        AuthenticatorAppValidationRequest request2 = AuthenticatorAppValidationRequest.builder()
                .providerId(1L)
                .clientId("client-id-1234567890")
                .clientSecret("client-secret-1234567890")
                .idpUrl("https://login.microsoftonline.com")
                .redirectUrl("https://example.com/callback")
                .authProtocol("oauth2")
                .userEmail("user@example.com")
                .build();

        assertEquals(request1.hashCode(), request2.hashCode());
    }

    @Test
    @DisplayName("Test toString")
    void testToString() {
        request.setProviderId(1L);
        request.setClientId("client-id-1234567890");
        request.setUserEmail("user@example.com");
        String toString = request.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("AuthenticatorAppValidationRequest") || 
                   toString.contains("providerId") || 
                   toString.contains("clientId") || 
                   toString.contains("userEmail"));
    }

    @Test
    @DisplayName("Test toString with all fields")
    void testToString_AllFields() {
        AuthenticatorAppValidationRequest request = AuthenticatorAppValidationRequest.builder()
                .providerId(1L)
                .clientId("client-id-1234567890")
                .clientSecret("client-secret-1234567890")
                .idpUrl("https://login.microsoftonline.com")
                .redirectUrl("https://example.com/callback")
                .authProtocol("oauth2")
                .userEmail("user@example.com")
                .testConnection(true)
                .validateRedirectUri(true)
                .checkEndpointAvailability(true)
                .validationTimeout(30)
                .build();

        String toString = request.toString();
        assertNotNull(toString);
    }

    @Test
    @DisplayName("Test equals - self comparison")
    void testEquals_SelfComparison() {
        AuthenticatorAppValidationRequest request = AuthenticatorAppValidationRequest.builder()
                .providerId(1L)
                .clientId("client-id-1234567890")
                .clientSecret("client-secret-1234567890")
                .idpUrl("https://login.microsoftonline.com")
                .redirectUrl("https://example.com/callback")
                .authProtocol("oauth2")
                .userEmail("user@example.com")
                .build();

        assertEquals(request, request);
    }

    @Test
    @DisplayName("Test equals - canEqual method")
    void testEquals_CanEqual() {
        AuthenticatorAppValidationRequest request1 = AuthenticatorAppValidationRequest.builder()
                .providerId(1L)
                .clientId("client-id-1234567890")
                .clientSecret("client-secret-1234567890")
                .idpUrl("https://login.microsoftonline.com")
                .redirectUrl("https://example.com/callback")
                .authProtocol("oauth2")
                .userEmail("user@example.com")
                .build();

        // Test canEqual with same type - using reflection to access canEqual
        try {
            java.lang.reflect.Method canEqualMethod = AuthenticatorAppValidationRequest.class.getMethod("canEqual", Object.class);
            assertTrue((Boolean) canEqualMethod.invoke(request1, request1));
            assertFalse((Boolean) canEqualMethod.invoke(request1, new Object()));
        } catch (Exception e) {
            // If canEqual is not accessible, just test equals behavior
            assertEquals(request1, request1);
            assertNotEquals(request1, new Object());
        }
    }

    @Test
    @DisplayName("Test equals - comprehensive null and non-null combinations")
    void testEquals_ComprehensiveNullCombinations() {
        AuthenticatorAppValidationRequest base = AuthenticatorAppValidationRequest.builder()
                .providerId(1L)
                .clientId("client-id-1234567890")
                .clientSecret("client-secret-1234567890")
                .idpUrl("https://login.microsoftonline.com")
                .redirectUrl("https://example.com/callback")
                .authProtocol("oauth2")
                .userEmail("user@example.com")
                .testConnection(true)
                .validateRedirectUri(true)
                .checkEndpointAvailability(true)
                .validationTimeout(30)
                .build();

        // Test each field with null vs non-null
        assertNotEquals(base, copyRequest(base, r -> r.setProviderId(null)));
        assertNotEquals(base, copyRequest(base, r -> r.setClientId(null)));
        assertNotEquals(base, copyRequest(base, r -> r.setClientSecret(null)));
        assertNotEquals(base, copyRequest(base, r -> r.setIdpUrl(null)));
        assertNotEquals(base, copyRequest(base, r -> r.setRedirectUrl(null)));
        assertNotEquals(base, copyRequest(base, r -> r.setAuthProtocol(null)));
        assertNotEquals(base, copyRequest(base, r -> r.setUserEmail(null)));
        assertNotEquals(base, copyRequest(base, r -> r.setValidationTimeout(null)));

        // Test both null for same field
        AuthenticatorAppValidationRequest nullProvider1 = copyRequest(base, r -> r.setProviderId(null));
        AuthenticatorAppValidationRequest nullProvider2 = copyRequest(base, r -> r.setProviderId(null));
        assertEquals(nullProvider1, nullProvider2);
    }

    @Test
    @DisplayName("Test equals - reverse comparison")
    void testEquals_ReverseComparison() {
        AuthenticatorAppValidationRequest request1 = AuthenticatorAppValidationRequest.builder()
                .providerId(1L)
                .clientId("client-id-1234567890")
                .clientSecret("client-secret-1234567890")
                .idpUrl("https://login.microsoftonline.com")
                .redirectUrl("https://example.com/callback")
                .authProtocol("oauth2")
                .userEmail("user@example.com")
                .build();
        
        AuthenticatorAppValidationRequest request2 = AuthenticatorAppValidationRequest.builder()
                .providerId(2L)
                .clientId("client-id-1234567890")
                .clientSecret("client-secret-1234567890")
                .idpUrl("https://login.microsoftonline.com")
                .redirectUrl("https://example.com/callback")
                .authProtocol("oauth2")
                .userEmail("user@example.com")
                .build();

        // Test symmetry
        assertNotEquals(request1, request2);
        assertNotEquals(request2, request1);
    }

    @Test
    @DisplayName("Test hashCode - null field handling")
    void testHashCode_NullFieldHandling() {
        AuthenticatorAppValidationRequest request1 = AuthenticatorAppValidationRequest.builder()
                .providerId(null)
                .clientId(null)
                .clientSecret(null)
                .idpUrl(null)
                .redirectUrl(null)
                .authProtocol(null)
                .userEmail(null)
                .validationTimeout(null)
                .build();

        AuthenticatorAppValidationRequest request2 = AuthenticatorAppValidationRequest.builder()
                .providerId(null)
                .clientId(null)
                .clientSecret(null)
                .idpUrl(null)
                .redirectUrl(null)
                .authProtocol(null)
                .userEmail(null)
                .validationTimeout(null)
                .build();

        assertEquals(request1.hashCode(), request2.hashCode());
    }

    @Test
    @DisplayName("Test equals - builder toString coverage")
    void testBuilderToString() {
        Object builder = AuthenticatorAppValidationRequest.builder()
                .providerId(1L)
                .clientId("client-id-1234567890")
                .userEmail("user@example.com");
        
        String builderToString = builder.toString();
        assertNotNull(builderToString);
    }

    private AuthenticatorAppValidationRequest copyRequest(
            AuthenticatorAppValidationRequest src, 
            Consumer<AuthenticatorAppValidationRequest> modifier) {
        AuthenticatorAppValidationRequest r = new AuthenticatorAppValidationRequest();
        r.setProviderId(src.getProviderId());
        r.setClientId(src.getClientId());
        r.setClientSecret(src.getClientSecret());
        r.setIdpUrl(src.getIdpUrl());
        r.setRedirectUrl(src.getRedirectUrl());
        r.setTenantId(src.getTenantId());
        r.setAuthProtocol(src.getAuthProtocol());
        r.setUserEmail(src.getUserEmail());
        r.setTestConnection(src.isTestConnection());
        r.setValidateRedirectUri(src.isValidateRedirectUri());
        r.setCheckEndpointAvailability(src.isCheckEndpointAvailability());
        r.setValidationTimeout(src.getValidationTimeout());
        modifier.accept(r);
        return r;
    }
}

