package com.iqg.enplan.settings.configuration.dto;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.HashMap;
import java.util.Map;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import java.util.function.Consumer;

class SsoValidationRequestTest {

    private Validator validator;
    private SsoValidationRequest request;

    @BeforeEach
    void setUp() {
        ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
        request = new SsoValidationRequest();
    }

    @Test
    @DisplayName("Test default constructor")
    void testDefaultConstructor() {
        assertNotNull(request);
        assertNull(request.getProvider());
        assertNull(request.getClientId());
        assertNull(request.getClientSecret());
        assertNull(request.getIdpUrl());
        assertNull(request.getRedirectUri());
        assertEquals("openid profile email", request.getScope());
        assertTrue(request.isValidateSslCertificate());
        assertTrue(request.isTestConnection());
        assertTrue(request.isValidateRedirectUri());
        assertTrue(request.isCheckEndpointAvailability());
        assertEquals(30, request.getValidationTimeout());
        assertFalse(request.isPerformFullValidation());
    }

    @Test
    @DisplayName("Test builder")
    void testBuilder() {
        Map<String, String> additionalConfig = new HashMap<>();
        additionalConfig.put("key1", "value1");

        SsoValidationRequest request = SsoValidationRequest.builder()
                .provider("microsoft")
                .clientId("client-123")
                .clientSecret("secret-123")
                .idpUrl("https://login.microsoftonline.com")
                .redirectUri("https://example.com/callback")
                .authProtocol("oauth2")
                .scope("openid profile")
                .validateSslCertificate(false)
                .testConnection(false)
                .validateRedirectUri(false)
                .checkEndpointAvailability(false)
                .additionalConfig(additionalConfig)
                .configId(1L)
                .validationTimeout(60)
                .performFullValidation(true)
                .testUsername("test@example.com")
                .testPassword("password")
                .expectedIssuer("https://sts.windows.net")
                .expectedAudience("audience-123")
                .build();

        assertEquals("microsoft", request.getProvider());
        assertEquals("client-123", request.getClientId());
        assertEquals("secret-123", request.getClientSecret());
        assertEquals("https://login.microsoftonline.com", request.getIdpUrl());
        assertEquals("https://example.com/callback", request.getRedirectUri());
        assertEquals("oauth2", request.getAuthProtocol());
        assertEquals("openid profile", request.getScope());
        assertFalse(request.isValidateSslCertificate());
        assertFalse(request.isTestConnection());
        assertFalse(request.isValidateRedirectUri());
        assertFalse(request.isCheckEndpointAvailability());
        assertNotNull(request.getAdditionalConfig());
        assertEquals(1L, request.getConfigId());
        assertEquals(60, request.getValidationTimeout());
        assertTrue(request.isPerformFullValidation());
        assertEquals("test@example.com", request.getTestUsername());
        assertEquals("password", request.getTestPassword());
        assertEquals("https://sts.windows.net", request.getExpectedIssuer());
        assertEquals("audience-123", request.getExpectedAudience());
    }

    @Test
    @DisplayName("Test setters and getters")
    void testSettersAndGetters() {
        Map<String, String> additionalConfig = new HashMap<>();
        additionalConfig.put("key1", "value1");
        Map<String, String> customRules = new HashMap<>();
        customRules.put("rule1", "value1");

        request.setProvider("google");
        request.setClientId("client-123");
        request.setClientSecret("secret-123");
        request.setIdpUrl("https://accounts.google.com");
        request.setRedirectUri("https://example.com/callback");
        request.setTokenEndpoint("https://oauth2.googleapis.com/token");
        request.setUserInfoEndpoint("https://www.googleapis.com/oauth2/v2/userinfo");
        request.setCertificate("cert-123");
        request.setTenantId("tenant-123");
        request.setDomainRestriction("example.com");
        request.setAuthProtocol("oauth2");
        request.setScope("openid profile email");
        request.setValidateSslCertificate(false);
        request.setTestConnection(false);
        request.setValidateRedirectUri(false);
        request.setCheckEndpointAvailability(false);
        request.setAdditionalConfig(additionalConfig);
        request.setConfigId(1L);
        request.setValidationTimeout(60);
        request.setPerformFullValidation(true);
        request.setTestUsername("test@example.com");
        request.setTestPassword("password");
        request.setExpectedIssuer("https://accounts.google.com");
        request.setExpectedAudience("audience-123");
        request.setCustomValidationRules(customRules);

        assertEquals("google", request.getProvider());
        assertEquals("client-123", request.getClientId());
        assertEquals("secret-123", request.getClientSecret());
        assertEquals("https://accounts.google.com", request.getIdpUrl());
        assertEquals("https://example.com/callback", request.getRedirectUri());
        assertEquals("https://oauth2.googleapis.com/token", request.getTokenEndpoint());
        assertEquals("https://www.googleapis.com/oauth2/v2/userinfo", request.getUserInfoEndpoint());
        assertEquals("cert-123", request.getCertificate());
        assertEquals("tenant-123", request.getTenantId());
        assertEquals("example.com", request.getDomainRestriction());
        assertEquals("oauth2", request.getAuthProtocol());
        assertEquals("openid profile email", request.getScope());
        assertFalse(request.isValidateSslCertificate());
        assertFalse(request.isTestConnection());
        assertFalse(request.isValidateRedirectUri());
        assertFalse(request.isCheckEndpointAvailability());
        assertNotNull(request.getAdditionalConfig());
        assertEquals(1L, request.getConfigId());
        assertEquals(60, request.getValidationTimeout());
        assertTrue(request.isPerformFullValidation());
        assertEquals("test@example.com", request.getTestUsername());
        assertEquals("password", request.getTestPassword());
        assertEquals("https://accounts.google.com", request.getExpectedIssuer());
        assertEquals("audience-123", request.getExpectedAudience());
        assertNotNull(request.getCustomValidationRules());
    }

    @Test
    @DisplayName("Test validation - provider is required")
    void testValidation_ProviderRequired() {
        Set<ConstraintViolation<SsoValidationRequest>> violations = validator.validate(request);
        assertTrue(violations.size() >= 1);
        assertTrue(violations.stream().anyMatch(v -> v.getPropertyPath().toString().equals("provider")));
    }

    @Test
    @DisplayName("Test validation - provider pattern")
    void testValidation_ProviderPattern() {
        request.setProvider("invalid");
        request.setIdpUrl("https://example.com");
        request.setAuthProtocol("oauth2");
        Set<ConstraintViolation<SsoValidationRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("provider")));
    }

    @Test
    @DisplayName("Test validation - valid providers")
    void testValidation_ValidProviders() {
        String[] validProviders = {"microsoft", "google", "okta", "auth0", "custom"};
        for (String provider : validProviders) {
            request.setProvider(provider);
            request.setIdpUrl("https://example.com");
            request.setAuthProtocol("oauth2");
            Set<ConstraintViolation<SsoValidationRequest>> violations = validator.validate(request);
            assertFalse(violations.stream().anyMatch(v -> 
                v.getPropertyPath().toString().equals("provider")));
        }
    }

    @Test
    @DisplayName("Test validation - IdP URL is required")
    void testValidation_IdpUrlRequired() {
        request.setProvider("microsoft");
        request.setAuthProtocol("oauth2");
        Set<ConstraintViolation<SsoValidationRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("idpUrl")));
    }

    @Test
    @DisplayName("Test validation - IdP URL pattern")
    void testValidation_IdpUrlPattern() {
        request.setProvider("microsoft");
        request.setIdpUrl("invalid-url");
        request.setAuthProtocol("oauth2");
        Set<ConstraintViolation<SsoValidationRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("idpUrl")));
    }

    @Test
    @DisplayName("Test validation - valid IdP URL")
    void testValidation_ValidIdpUrl() {
        request.setProvider("microsoft");
        request.setIdpUrl("https://login.microsoftonline.com");
        request.setAuthProtocol("oauth2");
        Set<ConstraintViolation<SsoValidationRequest>> violations = validator.validate(request);
        assertFalse(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("idpUrl")));
    }

    @Test
    @DisplayName("Test validation - auth protocol is required")
    void testValidation_AuthProtocolRequired() {
        request.setProvider("microsoft");
        request.setIdpUrl("https://example.com");
        Set<ConstraintViolation<SsoValidationRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("authProtocol")));
    }

    @Test
    @DisplayName("Test validation - auth protocol pattern")
    void testValidation_AuthProtocolPattern() {
        request.setProvider("microsoft");
        request.setIdpUrl("https://example.com");
        request.setAuthProtocol("invalid");
        Set<ConstraintViolation<SsoValidationRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("authProtocol")));
    }

    @Test
    @DisplayName("Test validation - valid auth protocols")
    void testValidation_ValidAuthProtocols() {
        String[] validProtocols = {"oauth2", "saml", "oidc"};
        for (String protocol : validProtocols) {
            request.setProvider("microsoft");
            request.setIdpUrl("https://example.com");
            request.setAuthProtocol(protocol);
            Set<ConstraintViolation<SsoValidationRequest>> violations = validator.validate(request);
            assertFalse(violations.stream().anyMatch(v -> 
                v.getPropertyPath().toString().equals("authProtocol")));
        }
    }

    @Test
    @DisplayName("Test validation - client ID min length")
    void testValidation_ClientIdMinLength() {
        request.setProvider("microsoft");
        request.setIdpUrl("https://example.com");
        request.setAuthProtocol("oauth2");
        request.setClientId("short");
        Set<ConstraintViolation<SsoValidationRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("clientId") && 
            v.getMessage().contains("10")));
    }

    @Test
    @DisplayName("Test validation - client ID max length")
    void testValidation_ClientIdMaxLength() {
        request.setProvider("microsoft");
        request.setIdpUrl("https://example.com");
        request.setAuthProtocol("oauth2");
        request.setClientId("a".repeat(501));
        Set<ConstraintViolation<SsoValidationRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("clientId") && 
            v.getMessage().contains("500")));
    }

    @Test
    @DisplayName("Test validation - client secret min length")
    void testValidation_ClientSecretMinLength() {
        request.setProvider("microsoft");
        request.setIdpUrl("https://example.com");
        request.setAuthProtocol("oauth2");
        request.setClientSecret("short");
        Set<ConstraintViolation<SsoValidationRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("clientSecret") && 
            v.getMessage().contains("10")));
    }

    @Test
    @DisplayName("Test validation - client secret max length")
    void testValidation_ClientSecretMaxLength() {
        request.setProvider("microsoft");
        request.setIdpUrl("https://example.com");
        request.setAuthProtocol("oauth2");
        request.setClientSecret("a".repeat(501));
        Set<ConstraintViolation<SsoValidationRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("clientSecret") && 
            v.getMessage().contains("500")));
    }

    @Test
    @DisplayName("Test validation - redirect URI pattern")
    void testValidation_RedirectUriPattern() {
        request.setProvider("microsoft");
        request.setIdpUrl("https://example.com");
        request.setAuthProtocol("oauth2");
        request.setRedirectUri("invalid-uri");
        Set<ConstraintViolation<SsoValidationRequest>> violations = validator.validate(request);
        assertTrue(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("redirectUri")));
    }

    @Test
    @DisplayName("Test validation - valid redirect URI")
    void testValidation_ValidRedirectUri() {
        request.setProvider("microsoft");
        request.setIdpUrl("https://example.com");
        request.setAuthProtocol("oauth2");
        request.setRedirectUri("https://example.com/callback");
        Set<ConstraintViolation<SsoValidationRequest>> violations = validator.validate(request);
        assertFalse(violations.stream().anyMatch(v -> 
            v.getPropertyPath().toString().equals("redirectUri")));
    }

    @Test
    @DisplayName("Test all-args constructor")
    void testAllArgsConstructor() {
        Map<String, String> additionalConfig = new HashMap<>();
        Map<String, String> customRules = new HashMap<>();

        SsoValidationRequest request = new SsoValidationRequest(
                "microsoft", "client-123", "secret-123", "https://example.com",
                "https://callback.com", "https://token.com", "https://userinfo.com",
                "cert-123", "tenant-123", "example.com", "oauth2", "openid profile",
                true, true, true, true, additionalConfig, 1L, 60, true,
                "test@example.com", "password", "issuer", "audience", customRules
        );

        assertEquals("microsoft", request.getProvider());
        assertEquals("client-123", request.getClientId());
        assertEquals("https://example.com", request.getIdpUrl());
    }

    @Test
    @DisplayName("Test equals and hashCode")
    void testEqualsAndHashCode() {
        SsoValidationRequest request1 = SsoValidationRequest.builder()
                .provider("microsoft")
                .idpUrl("https://example.com")
                .authProtocol("oauth2")
                .build();
        SsoValidationRequest request2 = SsoValidationRequest.builder()
                .provider("microsoft")
                .idpUrl("https://example.com")
                .authProtocol("oauth2")
                .build();
        SsoValidationRequest request3 = SsoValidationRequest.builder()
                .provider("google")
                .idpUrl("https://example.com")
                .authProtocol("oauth2")
                .build();

        assertEquals(request1, request2);
        assertEquals(request1.hashCode(), request2.hashCode());
        assertNotEquals(request1, request3);

        // Additional targeted checks to exercise Lombok-generated equals/hashCode branches
        // both-null equality for optional fields
        SsoValidationRequest a = SsoValidationRequest.builder()
            .provider("microsoft")
            .idpUrl("https://example.com")
            .authProtocol("oauth2")
            .clientId(null)
            .clientSecret(null)
            .build();
        SsoValidationRequest b = SsoValidationRequest.builder()
            .provider("microsoft")
            .idpUrl("https://example.com")
            .authProtocol("oauth2")
            .clientId(null)
            .clientSecret(null)
            .build();

        assertEquals(a, b);
        assertEquals(a.hashCode(), b.hashCode());

        // asymmetry via subclass canEqual returning false
        SsoValidationRequest sub = new SsoValidationRequest() {
            @Override
            public boolean canEqual(Object other) { return false; }
        };

        // ensure comparisons don't throw and follow canEqual semantics
        assertNotEquals(a, sub);
        assertNotEquals(sub, a);

        // differing single-field inequality
        SsoValidationRequest x = SsoValidationRequest.builder()
            .provider("microsoft")
            .idpUrl("https://example.com")
            .authProtocol("oauth2")
            .clientId("SOMEID")
            .build();
        assertNotEquals(a, x);
    }

    @Test
    @DisplayName("Test toString")
    void testToString() {
        request.setProvider("microsoft");
        String toString = request.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("microsoft"));
    }

    @Test
    @DisplayName("Exhaustive equals/hashCode branch coverage")
    void testEqualsHashCode_AllFieldsBranchCoverage() {
        Map<String, String> additional = new HashMap<>();
        additional.put("k", "v");
        Map<String, String> custom = new HashMap<>();
        custom.put("r", "v");

        SsoValidationRequest full = SsoValidationRequest.builder()
                .provider("prov")
                .clientId("client-12345")
                .clientSecret("secret-12345")
                .idpUrl("https://idp.example.com")
                .redirectUri("https://app/callback")
                .tokenEndpoint("https://idp.example.com/token")
                .userInfoEndpoint("https://idp.example.com/userinfo")
                .certificate("cert")
                .tenantId("tenant")
                .domainRestriction("domain")
                .authProtocol("oauth2")
                .scope("openid profile")
                .validateSslCertificate(true)
                .testConnection(true)
                .validateRedirectUri(true)
                .checkEndpointAvailability(true)
                .additionalConfig(additional)
                .configId(99L)
                .validationTimeout(120)
                .performFullValidation(true)
                .testUsername("u")
                .testPassword("p")
                .expectedIssuer("iss")
                .expectedAudience("aud")
                .customValidationRules(custom)
                .build();

        // Helper to copy all fields then apply a modifier
        Consumer<SsoValidationRequest> noop = r -> {};
        SsoValidationRequest copyBase = copyRequest(full, noop);
        assertEquals(full, copyBase);

        // function to assert null-vs-nonnull and both-null equality for reference fields
        // provider
        SsoValidationRequest nullProviderA = copyRequest(full, r -> r.setProvider(null));
        SsoValidationRequest nullProviderB = copyRequest(full, r -> r.setProvider(null));
        SsoValidationRequest diffProvider = copyRequest(full, r -> r.setProvider("other"));
        assertNotEquals(full, nullProviderA);
        assertNotEquals(nullProviderA, full);
        assertEquals(nullProviderA, nullProviderB);
        assertNotEquals(full, diffProvider);

        // clientId
        SsoValidationRequest nullClientA = copyRequest(full, r -> r.setClientId(null));
        SsoValidationRequest nullClientB = copyRequest(full, r -> r.setClientId(null));
        SsoValidationRequest diffClient = copyRequest(full, r -> r.setClientId("DIFFCLIENT"));
        assertNotEquals(full, nullClientA);
        assertEquals(nullClientA, nullClientB);
        assertNotEquals(full, diffClient);

        // clientSecret
        SsoValidationRequest nullSecretA = copyRequest(full, r -> r.setClientSecret(null));
        SsoValidationRequest nullSecretB = copyRequest(full, r -> r.setClientSecret(null));
        SsoValidationRequest diffSecret = copyRequest(full, r -> r.setClientSecret("DIFF"));
        assertNotEquals(full, nullSecretA);
        assertEquals(nullSecretA, nullSecretB);
        assertNotEquals(full, diffSecret);

        // idpUrl
        SsoValidationRequest nullIdpA = copyRequest(full, r -> r.setIdpUrl(null));
        SsoValidationRequest nullIdpB = copyRequest(full, r -> r.setIdpUrl(null));
        SsoValidationRequest diffIdp = copyRequest(full, r -> r.setIdpUrl("https://other"));
        assertNotEquals(full, nullIdpA);
        assertEquals(nullIdpA, nullIdpB);
        assertNotEquals(full, diffIdp);

        // redirectUri
        SsoValidationRequest nullRedirectA = copyRequest(full, r -> r.setRedirectUri(null));
        SsoValidationRequest nullRedirectB = copyRequest(full, r -> r.setRedirectUri(null));
        assertEquals(nullRedirectA, nullRedirectB);
        assertNotEquals(full, nullRedirectA);

        // booleans - flip to exercise primitive comparisons
        SsoValidationRequest flipSsl = copyRequest(full, r -> r.setValidateSslCertificate(false));
        assertNotEquals(full, flipSsl);
        SsoValidationRequest flipTestConn = copyRequest(full, r -> r.setTestConnection(false));
        assertNotEquals(full, flipTestConn);
        SsoValidationRequest flipValidateRedirect = copyRequest(full, r -> r.setValidateRedirectUri(false));
        assertNotEquals(full, flipValidateRedirect);
        SsoValidationRequest flipCheckEndpoint = copyRequest(full, r -> r.setCheckEndpointAvailability(false));
        assertNotEquals(full, flipCheckEndpoint);

        // additional config map
        SsoValidationRequest nullAdditionalA = copyRequest(full, r -> r.setAdditionalConfig(null));
        SsoValidationRequest nullAdditionalB = copyRequest(full, r -> r.setAdditionalConfig(null));
        assertEquals(nullAdditionalA, nullAdditionalB);
        assertNotEquals(full, nullAdditionalA);

        // configId / validationTimeout
        SsoValidationRequest nullConfigId = copyRequest(full, r -> r.setConfigId(null));
        SsoValidationRequest nullTimeout = copyRequest(full, r -> r.setValidationTimeout(null));
        assertNotEquals(full, nullConfigId);
        assertNotEquals(full, nullTimeout);

        // performFullValidation flip
        SsoValidationRequest flipFullValidation = copyRequest(full, r -> r.setPerformFullValidation(false));
        assertNotEquals(full, flipFullValidation);

        // credentials and issuer/audience
        SsoValidationRequest nullCredentials = copyRequest(full, r -> { r.setTestUsername(null); r.setTestPassword(null); });
        SsoValidationRequest nullIssuer = copyRequest(full, r -> r.setExpectedIssuer(null));
        SsoValidationRequest nullAudience = copyRequest(full, r -> r.setExpectedAudience(null));
        assertNotEquals(full, nullCredentials);
        assertNotEquals(full, nullIssuer);
        assertNotEquals(full, nullAudience);

        // custom rules map
        SsoValidationRequest nullCustomA = copyRequest(full, r -> r.setCustomValidationRules(null));
        SsoValidationRequest nullCustomB = copyRequest(full, r -> r.setCustomValidationRules(null));
        assertEquals(nullCustomA, nullCustomB);
        assertNotEquals(full, nullCustomA);

        // call hashCode on variants to exercise method
        full.hashCode();
        nullProviderA.hashCode();
        diffProvider.hashCode();
        nullClientA.hashCode();
        diffClient.hashCode();
        nullSecretA.hashCode();
        diffSecret.hashCode();
        nullIdpA.hashCode();
        diffIdp.hashCode();
        flipSsl.hashCode();
        nullAdditionalA.hashCode();
        nullConfigId.hashCode();
        nullTimeout.hashCode();
        nullCredentials.hashCode();
        nullCustomA.hashCode();
    }

    @Test
    @DisplayName("Remaining fields equals/hashCode coverage")
    void testEqualsHashCode_RemainingFields() {
        Map<String, String> additional = new HashMap<>();
        additional.put("k", "v");
        Map<String, String> custom = new HashMap<>();
        custom.put("r", "v");

        SsoValidationRequest full = SsoValidationRequest.builder()
                .provider("prov")
                .clientId("client-12345")
                .clientSecret("secret-12345")
                .idpUrl("https://idp.example.com")
                .redirectUri("https://app/callback")
                .tokenEndpoint("https://idp.example.com/token")
                .userInfoEndpoint("https://idp.example.com/userinfo")
                .certificate("cert")
                .tenantId("tenant")
                .domainRestriction("domain")
                .authProtocol("oauth2")
                .scope("openid profile")
                .additionalConfig(additional)
                .configId(99L)
                .validationTimeout(120)
                .performFullValidation(true)
                .testUsername("u")
                .testPassword("p")
                .expectedIssuer("iss")
                .expectedAudience("aud")
                .customValidationRules(custom)
                .build();

        // tokenEndpoint
        SsoValidationRequest nullTokenA = copyRequest(full, r -> r.setTokenEndpoint(null));
        SsoValidationRequest nullTokenB = copyRequest(full, r -> r.setTokenEndpoint(null));
        SsoValidationRequest diffToken = copyRequest(full, r -> r.setTokenEndpoint("https://other/token"));
        assertEquals(nullTokenA, nullTokenB);
        assertNotEquals(full, nullTokenA);
        assertNotEquals(full, diffToken);

        // userInfoEndpoint
        SsoValidationRequest nullUserInfoA = copyRequest(full, r -> r.setUserInfoEndpoint(null));
        SsoValidationRequest nullUserInfoB = copyRequest(full, r -> r.setUserInfoEndpoint(null));
        SsoValidationRequest diffUserInfo = copyRequest(full, r -> r.setUserInfoEndpoint("https://other/userinfo"));
        assertEquals(nullUserInfoA, nullUserInfoB);
        assertNotEquals(full, nullUserInfoA);
        assertNotEquals(full, diffUserInfo);

        // certificate
        SsoValidationRequest nullCertA = copyRequest(full, r -> r.setCertificate(null));
        SsoValidationRequest nullCertB = copyRequest(full, r -> r.setCertificate(null));
        SsoValidationRequest diffCert = copyRequest(full, r -> r.setCertificate("othercert"));
        assertEquals(nullCertA, nullCertB);
        assertNotEquals(full, nullCertA);
        assertNotEquals(full, diffCert);

        // tenantId and domainRestriction
        SsoValidationRequest nullTenantA = copyRequest(full, r -> r.setTenantId(null));
        SsoValidationRequest nullTenantB = copyRequest(full, r -> r.setTenantId(null));
        SsoValidationRequest diffTenant = copyRequest(full, r -> r.setTenantId("otherTenant"));
        assertEquals(nullTenantA, nullTenantB);
        assertNotEquals(full, nullTenantA);
        assertNotEquals(full, diffTenant);

        SsoValidationRequest nullDomainA = copyRequest(full, r -> r.setDomainRestriction(null));
        SsoValidationRequest nullDomainB = copyRequest(full, r -> r.setDomainRestriction(null));
        SsoValidationRequest diffDomain = copyRequest(full, r -> r.setDomainRestriction("otherDomain"));
        assertEquals(nullDomainA, nullDomainB);
        assertNotEquals(full, nullDomainA);
        assertNotEquals(full, diffDomain);

        // authProtocol and scope
        SsoValidationRequest diffAuth = copyRequest(full, r -> r.setAuthProtocol("saml"));
        assertNotEquals(full, diffAuth);
        SsoValidationRequest nullScopeA = copyRequest(full, r -> r.setScope(null));
        SsoValidationRequest nullScopeB = copyRequest(full, r -> r.setScope(null));
        assertEquals(nullScopeA, nullScopeB);
        assertNotEquals(full, nullScopeA);

        // expected issuer/audience
        SsoValidationRequest diffIssuer = copyRequest(full, r -> r.setExpectedIssuer("otherIss"));
        SsoValidationRequest diffAudience = copyRequest(full, r -> r.setExpectedAudience("otherAud"));
        assertNotEquals(full, diffIssuer);
        assertNotEquals(full, diffAudience);

        // custom rules map differing
        SsoValidationRequest diffCustom = copyRequest(full, r -> {
            Map<String, String> c = new HashMap<>();
            c.put("x", "y");
            r.setCustomValidationRules(c);
        });
        assertNotEquals(full, diffCustom);

        // call hashCode on these variants
        nullTokenA.hashCode();
        diffToken.hashCode();
        nullUserInfoA.hashCode();
        diffUserInfo.hashCode();
        nullCertA.hashCode();
        diffCert.hashCode();
        nullTenantA.hashCode();
        diffTenant.hashCode();
        nullDomainA.hashCode();
        diffDomain.hashCode();
        diffAuth.hashCode();
        nullScopeA.hashCode();
        diffIssuer.hashCode();
        diffAudience.hashCode();
        diffCustom.hashCode();
    }

    @Test
    @DisplayName("Equals symmetry and both-side comparisons")
    void testEqualsSymmetry_AllVariants() {
        Map<String, String> additional = new HashMap<>();
        additional.put("k", "v");
        Map<String, String> custom = new HashMap<>();
        custom.put("r", "v");

        SsoValidationRequest full = SsoValidationRequest.builder()
                .provider("prov")
                .clientId("client-12345")
                .clientSecret("secret-12345")
                .idpUrl("https://idp.example.com")
                .redirectUri("https://app/callback")
                .tokenEndpoint("https://idp.example.com/token")
                .userInfoEndpoint("https://idp.example.com/userinfo")
                .certificate("cert")
                .tenantId("tenant")
                .domainRestriction("domain")
                .authProtocol("oauth2")
                .scope("openid profile")
                .additionalConfig(additional)
                .configId(99L)
                .validationTimeout(120)
                .performFullValidation(true)
                .testUsername("u")
                .testPassword("p")
                .expectedIssuer("iss")
                .expectedAudience("aud")
                .customValidationRules(custom)
                .build();

        // create variants
        SsoValidationRequest nullProvider = copyRequest(full, r -> r.setProvider(null));
        SsoValidationRequest diffProvider = copyRequest(full, r -> r.setProvider("other"));
        SsoValidationRequest nullClient = copyRequest(full, r -> r.setClientId(null));
        SsoValidationRequest diffClient = copyRequest(full, r -> r.setClientId("DIFFCLIENT"));
        SsoValidationRequest nullSecret = copyRequest(full, r -> r.setClientSecret(null));
        SsoValidationRequest diffSecret = copyRequest(full, r -> r.setClientSecret("DIFF"));
        SsoValidationRequest nullIdp = copyRequest(full, r -> r.setIdpUrl(null));
        SsoValidationRequest diffIdp = copyRequest(full, r -> r.setIdpUrl("https://other"));
        SsoValidationRequest nullRedirect = copyRequest(full, r -> r.setRedirectUri(null));
        SsoValidationRequest flipSsl = copyRequest(full, r -> r.setValidateSslCertificate(false));
        SsoValidationRequest flipTestConn = copyRequest(full, r -> r.setTestConnection(false));
        SsoValidationRequest nullAdditional = copyRequest(full, r -> r.setAdditionalConfig(null));
        SsoValidationRequest nullConfigId = copyRequest(full, r -> r.setConfigId(null));
        SsoValidationRequest nullTimeout = copyRequest(full, r -> r.setValidationTimeout(null));
        SsoValidationRequest flipFull = copyRequest(full, r -> r.setPerformFullValidation(false));
        SsoValidationRequest nullCredentials = copyRequest(full, r -> { r.setTestUsername(null); r.setTestPassword(null); });
        SsoValidationRequest nullIssuer = copyRequest(full, r -> r.setExpectedIssuer(null));
        SsoValidationRequest nullAudience = copyRequest(full, r -> r.setExpectedAudience(null));
        SsoValidationRequest nullCustom = copyRequest(full, r -> r.setCustomValidationRules(null));
        SsoValidationRequest nullToken = copyRequest(full, r -> r.setTokenEndpoint(null));
        SsoValidationRequest diffToken = copyRequest(full, r -> r.setTokenEndpoint("https://other/token"));
        SsoValidationRequest nullUserInfo = copyRequest(full, r -> r.setUserInfoEndpoint(null));
        SsoValidationRequest diffUserInfo = copyRequest(full, r -> r.setUserInfoEndpoint("https://other/userinfo"));
        SsoValidationRequest nullCert = copyRequest(full, r -> r.setCertificate(null));
        SsoValidationRequest diffCert = copyRequest(full, r -> r.setCertificate("othercert"));
        SsoValidationRequest nullTenant = copyRequest(full, r -> r.setTenantId(null));
        SsoValidationRequest diffTenant = copyRequest(full, r -> r.setTenantId("otherTenant"));
        SsoValidationRequest nullDomain = copyRequest(full, r -> r.setDomainRestriction(null));
        SsoValidationRequest diffDomain = copyRequest(full, r -> r.setDomainRestriction("otherDomain"));
        SsoValidationRequest diffAuth = copyRequest(full, r -> r.setAuthProtocol("saml"));
        SsoValidationRequest nullScope = copyRequest(full, r -> r.setScope(null));
        SsoValidationRequest diffIssuer = copyRequest(full, r -> r.setExpectedIssuer("otherIss"));
        SsoValidationRequest diffAudience = copyRequest(full, r -> r.setExpectedAudience("otherAud"));
        SsoValidationRequest diffCustom = copyRequest(full, r -> {
            Map<String, String> c = new HashMap<>();
            c.put("x", "y");
            r.setCustomValidationRules(c);
        });

        SsoValidationRequest[] variants = new SsoValidationRequest[] {
                nullProvider, diffProvider, nullClient, diffClient, nullSecret, diffSecret,
                nullIdp, diffIdp, nullRedirect, flipSsl, flipTestConn, nullAdditional,
                nullConfigId, nullTimeout, flipFull, nullCredentials, nullIssuer, nullAudience,
                nullCustom, nullToken, diffToken, nullUserInfo, diffUserInfo, nullCert, diffCert,
                nullTenant, diffTenant, nullDomain, diffDomain, diffAuth, nullScope,
                diffIssuer, diffAudience, diffCustom
        };

        for (SsoValidationRequest v : variants) {
            assertNotEquals(full, v);
            assertNotEquals(v, full);
        }

        // both-null symmetric pairs
        SsoValidationRequest npA = copyRequest(full, r -> r.setProvider(null));
        SsoValidationRequest npB = copyRequest(full, r -> r.setProvider(null));
        assertEquals(npA, npB);
        assertEquals(npB, npA);

        SsoValidationRequest ncA = copyRequest(full, r -> r.setClientId(null));
        SsoValidationRequest ncB = copyRequest(full, r -> r.setClientId(null));
        assertEquals(ncA, ncB);
        assertEquals(ncB, ncA);
    }

    @Test
    @DisplayName("Exhaustive both-direction null and boolean-flip checks")
    void testEqualsBothDirectionsExhaustive() {
        Map<String, String> additional = new HashMap<>();
        additional.put("k", "v");
        Map<String, String> custom = new HashMap<>();
        custom.put("r", "v");

        SsoValidationRequest full = SsoValidationRequest.builder()
                .provider("prov")
                .clientId("client-12345")
                .clientSecret("secret-12345")
                .idpUrl("https://idp.example.com")
                .redirectUri("https://app/callback")
                .tokenEndpoint("https://idp.example.com/token")
                .userInfoEndpoint("https://idp.example.com/userinfo")
                .certificate("cert")
                .tenantId("tenant")
                .domainRestriction("domain")
                .authProtocol("oauth2")
                .scope("openid profile")
                .validateSslCertificate(true)
                .testConnection(true)
                .validateRedirectUri(true)
                .checkEndpointAvailability(true)
                .additionalConfig(additional)
                .configId(99L)
                .validationTimeout(120)
                .performFullValidation(true)
                .testUsername("u")
                .testPassword("p")
                .expectedIssuer("iss")
                .expectedAudience("aud")
                .customValidationRules(custom)
                .build();

        // reference fields: null vs non-null (both directions)
        SsoValidationRequest[] nullVariants = new SsoValidationRequest[] {
                copyRequest(full, r -> r.setProvider(null)),
                copyRequest(full, r -> r.setClientId(null)),
                copyRequest(full, r -> r.setClientSecret(null)),
                copyRequest(full, r -> r.setIdpUrl(null)),
                copyRequest(full, r -> r.setRedirectUri(null)),
                copyRequest(full, r -> r.setTokenEndpoint(null)),
                copyRequest(full, r -> r.setUserInfoEndpoint(null)),
                copyRequest(full, r -> r.setCertificate(null)),
                copyRequest(full, r -> r.setTenantId(null)),
                copyRequest(full, r -> r.setDomainRestriction(null)),
                copyRequest(full, r -> r.setAuthProtocol(null)),
                copyRequest(full, r -> r.setScope(null)),
                copyRequest(full, r -> r.setAdditionalConfig(null)),
                copyRequest(full, r -> r.setConfigId(null)),
                copyRequest(full, r -> r.setValidationTimeout(null)),
                copyRequest(full, r -> r.setTestUsername(null)),
                copyRequest(full, r -> r.setTestPassword(null)),
                copyRequest(full, r -> r.setExpectedIssuer(null)),
                copyRequest(full, r -> r.setExpectedAudience(null)),
                copyRequest(full, r -> r.setCustomValidationRules(null))
        };

        for (SsoValidationRequest v : nullVariants) {
            assertNotEquals(full, v);
            assertNotEquals(v, full);
            // exercise hashCode on both
            full.hashCode();
            v.hashCode();
        }

        // boolean flips (both directions)
        SsoValidationRequest flip1 = copyRequest(full, r -> r.setValidateSslCertificate(false));
        SsoValidationRequest flip2 = copyRequest(full, r -> r.setTestConnection(false));
        SsoValidationRequest flip3 = copyRequest(full, r -> r.setValidateRedirectUri(false));
        SsoValidationRequest flip4 = copyRequest(full, r -> r.setCheckEndpointAvailability(false));
        SsoValidationRequest flip5 = copyRequest(full, r -> r.setPerformFullValidation(false));

        SsoValidationRequest[] flips = new SsoValidationRequest[] { flip1, flip2, flip3, flip4, flip5 };
        for (SsoValidationRequest f : flips) {
            assertNotEquals(full, f);
            assertNotEquals(f, full);
            full.hashCode();
            f.hashCode();
        }
    }

    @Test
    @DisplayName("Programmatic single-field variants both-direction coverage")
    void testEquals_AllSingleFieldVariants() {
        Map<String, String> additional = new HashMap<>();
        additional.put("k", "v");
        Map<String, String> custom = new HashMap<>();
        custom.put("r", "v");

        SsoValidationRequest full = SsoValidationRequest.builder()
                .provider("prov")
                .clientId("client-12345")
                .clientSecret("secret-12345")
                .idpUrl("https://idp.example.com")
                .redirectUri("https://app/callback")
                .tokenEndpoint("https://idp.example.com/token")
                .userInfoEndpoint("https://idp.example.com/userinfo")
                .certificate("cert")
                .tenantId("tenant")
                .domainRestriction("domain")
                .authProtocol("oauth2")
                .scope("openid profile")
                .validateSslCertificate(true)
                .testConnection(true)
                .validateRedirectUri(true)
                .checkEndpointAvailability(true)
                .additionalConfig(additional)
                .configId(99L)
                .validationTimeout(120)
                .performFullValidation(true)
                .testUsername("u")
                .testPassword("p")
                .expectedIssuer("iss")
                .expectedAudience("aud")
                .customValidationRules(custom)
                .build();

        // list of modifiers that create null or different variants for each field
        java.util.List<java.util.function.Function<SsoValidationRequest, SsoValidationRequest>> modifiers = java.util.List.of(
                src -> copyRequest(src, r -> r.setProvider(null)),
                src -> copyRequest(src, r -> r.setProvider("otherProv")),
                src -> copyRequest(src, r -> r.setClientId(null)),
                src -> copyRequest(src, r -> r.setClientId("DIFFCLIENT")),
                src -> copyRequest(src, r -> r.setClientSecret(null)),
                src -> copyRequest(src, r -> r.setClientSecret("DIFFSECRET")),
                src -> copyRequest(src, r -> r.setIdpUrl(null)),
                src -> copyRequest(src, r -> r.setIdpUrl("https://other")),
                src -> copyRequest(src, r -> r.setRedirectUri(null)),
                src -> copyRequest(src, r -> r.setRedirectUri("https://other/cb")),
                src -> copyRequest(src, r -> r.setTokenEndpoint(null)),
                src -> copyRequest(src, r -> r.setTokenEndpoint("https://other/token")),
                src -> copyRequest(src, r -> r.setUserInfoEndpoint(null)),
                src -> copyRequest(src, r -> r.setUserInfoEndpoint("https://other/userinfo")),
                src -> copyRequest(src, r -> r.setCertificate(null)),
                src -> copyRequest(src, r -> r.setCertificate("othercert")),
                src -> copyRequest(src, r -> r.setTenantId(null)),
                src -> copyRequest(src, r -> r.setTenantId("otherTenant")),
                src -> copyRequest(src, r -> r.setDomainRestriction(null)),
                src -> copyRequest(src, r -> r.setDomainRestriction("otherDomain")),
                src -> copyRequest(src, r -> r.setAuthProtocol(null)),
                src -> copyRequest(src, r -> r.setAuthProtocol("saml")),
                src -> copyRequest(src, r -> r.setScope(null)),
                src -> copyRequest(src, r -> r.setScope("other scope")),
                src -> copyRequest(src, r -> r.setAdditionalConfig(null)),
                src -> copyRequest(src, r -> { Map<String,String> m = new HashMap<>(); m.put("x","y"); r.setAdditionalConfig(m); }),
                src -> copyRequest(src, r -> r.setConfigId(null)),
                src -> copyRequest(src, r -> r.setConfigId(123L)),
                src -> copyRequest(src, r -> r.setValidationTimeout(null)),
                src -> copyRequest(src, r -> r.setValidationTimeout(999)),
                src -> copyRequest(src, r -> r.setPerformFullValidation(false)),
                src -> copyRequest(src, r -> r.setTestUsername(null)),
                src -> copyRequest(src, r -> r.setTestUsername("other")),
                src -> copyRequest(src, r -> r.setTestPassword(null)),
                src -> copyRequest(src, r -> r.setTestPassword("other")),
                src -> copyRequest(src, r -> r.setExpectedIssuer(null)),
                src -> copyRequest(src, r -> r.setExpectedIssuer("otherIss")),
                src -> copyRequest(src, r -> r.setExpectedAudience(null)),
                src -> copyRequest(src, r -> r.setExpectedAudience("otherAud")),
                src -> copyRequest(src, r -> r.setCustomValidationRules(null)),
                src -> copyRequest(src, r -> { Map<String,String> c = new HashMap<>(); c.put("z","w"); r.setCustomValidationRules(c); })
        );

        for (var fn : modifiers) {
            SsoValidationRequest v = fn.apply(full);
            assertNotEquals(full, v);
            assertNotEquals(v, full);
            // also exercise hashCode on both
            full.hashCode();
            v.hashCode();
        }

        // equals against null and different type
        assertNotEquals(full, null);
        assertNotEquals(full, new Object());
    }

    @Test
    @DisplayName("Exhaustive pairwise variant comparisons to hit all equals branches")
    void testEquals_ExhaustivePairwise() {
        Map<String, String> additional = new HashMap<>();
        additional.put("k", "v");
        Map<String, String> custom = new HashMap<>();
        custom.put("r", "v");

        SsoValidationRequest full = SsoValidationRequest.builder()
                .provider("prov")
                .clientId("client-12345")
                .clientSecret("secret-12345")
                .idpUrl("https://idp.example.com")
                .redirectUri("https://app/callback")
                .tokenEndpoint("https://idp.example.com/token")
                .userInfoEndpoint("https://idp.example.com/userinfo")
                .certificate("cert")
                .tenantId("tenant")
                .domainRestriction("domain")
                .authProtocol("oauth2")
                .scope("openid profile")
                .validateSslCertificate(true)
                .testConnection(true)
                .validateRedirectUri(true)
                .checkEndpointAvailability(true)
                .additionalConfig(additional)
                .configId(99L)
                .validationTimeout(120)
                .performFullValidation(true)
                .testUsername("u")
                .testPassword("p")
                .expectedIssuer("iss")
                .expectedAudience("aud")
                .customValidationRules(custom)
                .build();

        java.util.List<SsoValidationRequest> variants = new java.util.ArrayList<>();
        variants.add(full);

        // generate null and different variants for each field
        variants.add(copyRequest(full, r -> r.setProvider(null)));
        variants.add(copyRequest(full, r -> r.setProvider("otherProv")));
        variants.add(copyRequest(full, r -> r.setClientId(null)));
        variants.add(copyRequest(full, r -> r.setClientId("DIFFCLIENT")));
        variants.add(copyRequest(full, r -> r.setClientSecret(null)));
        variants.add(copyRequest(full, r -> r.setClientSecret("DIFFSECRET")));
        variants.add(copyRequest(full, r -> r.setIdpUrl(null)));
        variants.add(copyRequest(full, r -> r.setIdpUrl("https://other")));
        variants.add(copyRequest(full, r -> r.setRedirectUri(null)));
        variants.add(copyRequest(full, r -> r.setRedirectUri("https://other/cb")));
        variants.add(copyRequest(full, r -> r.setTokenEndpoint(null)));
        variants.add(copyRequest(full, r -> r.setTokenEndpoint("https://other/token")));
        variants.add(copyRequest(full, r -> r.setUserInfoEndpoint(null)));
        variants.add(copyRequest(full, r -> r.setUserInfoEndpoint("https://other/userinfo")));
        variants.add(copyRequest(full, r -> r.setCertificate(null)));
        variants.add(copyRequest(full, r -> r.setCertificate("othercert")));
        variants.add(copyRequest(full, r -> r.setTenantId(null)));
        variants.add(copyRequest(full, r -> r.setTenantId("otherTenant")));
        variants.add(copyRequest(full, r -> r.setDomainRestriction(null)));
        variants.add(copyRequest(full, r -> r.setDomainRestriction("otherDomain")));
        variants.add(copyRequest(full, r -> r.setAuthProtocol(null)));
        variants.add(copyRequest(full, r -> r.setAuthProtocol("saml")));
        variants.add(copyRequest(full, r -> r.setScope(null)));
        variants.add(copyRequest(full, r -> r.setScope("other scope")));
        variants.add(copyRequest(full, r -> r.setAdditionalConfig(null)));
        variants.add(copyRequest(full, r -> { Map<String,String> m = new HashMap<>(); m.put("x","y"); r.setAdditionalConfig(m); }));
        variants.add(copyRequest(full, r -> r.setConfigId(null)));
        variants.add(copyRequest(full, r -> r.setConfigId(123L)));
        variants.add(copyRequest(full, r -> r.setValidationTimeout(null)));
        variants.add(copyRequest(full, r -> r.setValidationTimeout(999)));
        variants.add(copyRequest(full, r -> r.setPerformFullValidation(false)));
        variants.add(copyRequest(full, r -> r.setTestUsername(null)));
        variants.add(copyRequest(full, r -> r.setTestUsername("other")));
        variants.add(copyRequest(full, r -> r.setTestPassword(null)));
        variants.add(copyRequest(full, r -> r.setTestPassword("other")));
        variants.add(copyRequest(full, r -> r.setExpectedIssuer(null)));
        variants.add(copyRequest(full, r -> r.setExpectedIssuer("otherIss")));
        variants.add(copyRequest(full, r -> r.setExpectedAudience(null)));
        variants.add(copyRequest(full, r -> r.setExpectedAudience("otherAud")));
        variants.add(copyRequest(full, r -> r.setCustomValidationRules(null)));
        variants.add(copyRequest(full, r -> { Map<String,String> c = new HashMap<>(); c.put("z","w"); r.setCustomValidationRules(c); }));

        // pairwise compare every variant against every other variant
        for (int i = 0; i < variants.size(); i++) {
            for (int j = 0; j < variants.size(); j++) {
                SsoValidationRequest vi = variants.get(i);
                SsoValidationRequest vj = variants.get(j);
                // call equals both directions and hashCode to execute branches
                boolean eq1 = vi.equals(vj);
                boolean eq2 = vj.equals(vi);
                // symmetry must hold when both equal
                if (eq1) {
                    assertEquals(eq1, eq2);
                }
                vi.hashCode();
                vj.hashCode();
            }
        }
    }

    private SsoValidationRequest copyRequest(SsoValidationRequest src, Consumer<SsoValidationRequest> modifier) {
        SsoValidationRequest r = new SsoValidationRequest();
        r.setProvider(src.getProvider());
        r.setClientId(src.getClientId());
        r.setClientSecret(src.getClientSecret());
        r.setIdpUrl(src.getIdpUrl());
        r.setRedirectUri(src.getRedirectUri());
        r.setTokenEndpoint(src.getTokenEndpoint());
        r.setUserInfoEndpoint(src.getUserInfoEndpoint());
        r.setCertificate(src.getCertificate());
        r.setTenantId(src.getTenantId());
        r.setDomainRestriction(src.getDomainRestriction());
        r.setAuthProtocol(src.getAuthProtocol());
        r.setScope(src.getScope());
        r.setValidateSslCertificate(src.isValidateSslCertificate());
        r.setTestConnection(src.isTestConnection());
        r.setValidateRedirectUri(src.isValidateRedirectUri());
        r.setCheckEndpointAvailability(src.isCheckEndpointAvailability());
        r.setAdditionalConfig(src.getAdditionalConfig());
        r.setConfigId(src.getConfigId());
        r.setValidationTimeout(src.getValidationTimeout());
        r.setPerformFullValidation(src.isPerformFullValidation());
        r.setTestUsername(src.getTestUsername());
        r.setTestPassword(src.getTestPassword());
        r.setExpectedIssuer(src.getExpectedIssuer());
        r.setExpectedAudience(src.getExpectedAudience());
        r.setCustomValidationRules(src.getCustomValidationRules());
        modifier.accept(r);
        return r;
    }

    @Test
    @DisplayName("Target remaining equals branches")
    void testEquals_TargetRemainingBranches() {
        SsoValidationRequest a = SsoValidationRequest.builder()
                .provider("prov")
                .clientId(null)
                .scope("openid profile")
                .additionalConfig(null)
                .build();

        SsoValidationRequest b = SsoValidationRequest.builder()
                .provider("prov")
                .clientId("cid")
                .scope(null)
                .additionalConfig(new HashMap<>())
                .build();

        // ensure both-direction inequality and exercise hashCode
        assertNotEquals(a, b);
        assertNotEquals(b, a);
        a.hashCode();
        b.hashCode();
    }
}

