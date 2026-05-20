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

class SsoAuthenticationRequestTest {

    private Validator validator;
    private SsoAuthenticationRequest request;

    @BeforeEach
    void setUp() {
        ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
        
        request = SsoAuthenticationRequest.builder()
            .provider("microsoft")
            .authorizationCode("auth-code-123")
            .redirectUri("https://app.example.com/callback")
            .state("state-123")
            .build();
    }

    @Test
    @DisplayName("Test valid request")
    void testValidRequest() {
        Set<ConstraintViolation<SsoAuthenticationRequest>> violations = validator.validate(request);
        assertTrue(violations.isEmpty());
    }

    @Test
    @DisplayName("Test null provider")
    void testNullProvider() {
        request.setProvider(null);
        Set<ConstraintViolation<SsoAuthenticationRequest>> violations = validator.validate(request);
        assertFalse(violations.isEmpty());
        assertTrue(violations.stream()
            .anyMatch(v -> v.getPropertyPath().toString().equals("provider")));
    }

    @Test
    @DisplayName("Test invalid provider pattern")
    void testInvalidProviderPattern() {
        request.setProvider("invalid-provider");
        Set<ConstraintViolation<SsoAuthenticationRequest>> violations = validator.validate(request);
        assertFalse(violations.isEmpty());
    }

    @Test
    @DisplayName("Test valid providers")
    void testValidProviders() {
        String[] validProviders = {"microsoft", "google", "okta", "auth0", "custom"};
        for (String provider : validProviders) {
            request.setProvider(provider);
            Set<ConstraintViolation<SsoAuthenticationRequest>> violations = validator.validate(request);
            assertTrue(violations.isEmpty(), "Provider " + provider + " should be valid");
        }
    }

    @Test
    @DisplayName("Test allArgsConstructor")
    void testAllArgsConstructor() {
        Map<String, String> additionalParams = new HashMap<>();
        additionalParams.put("key1", "value1");
        
        SsoAuthenticationRequest newRequest = new SsoAuthenticationRequest(
            "google", "code-123", "https://callback.com", "state-456",
            "user@example.com", "password123", "id-token", "access-token",
            "refresh-token", "authorization_code", "openid profile email",
            "nonce-123", "code-verifier", additionalParams, "client-id",
            "client-secret", true, 7200, "192.168.1.1", "Mozilla/5.0"
        );
        
        assertEquals("google", newRequest.getProvider());
        assertEquals("code-123", newRequest.getAuthorizationCode());
        assertEquals("https://callback.com", newRequest.getRedirectUri());
        assertEquals("state-456", newRequest.getState());
        assertEquals("user@example.com", newRequest.getUsername());
        assertEquals("password123", newRequest.getPassword());
        assertEquals("id-token", newRequest.getIdToken());
        assertEquals("access-token", newRequest.getAccessToken());
        assertEquals("refresh-token", newRequest.getRefreshToken());
        assertEquals("authorization_code", newRequest.getGrantType());
        assertEquals("openid profile email", newRequest.getScope());
        assertEquals("nonce-123", newRequest.getNonce());
        assertEquals("code-verifier", newRequest.getCodeVerifier());
        assertEquals("client-id", newRequest.getClientId());
        assertEquals("client-secret", newRequest.getClientSecret());
        assertTrue(newRequest.isRememberMe());
        assertEquals(7200, newRequest.getSessionTimeout());
        assertEquals("192.168.1.1", newRequest.getClientIpAddress());
        assertEquals("Mozilla/5.0", newRequest.getUserAgent());
    }

    @Test
    @DisplayName("Test builder pattern")
    void testBuilderPattern() {
        Map<String, String> params = new HashMap<>();
        params.put("param1", "value1");
        
        SsoAuthenticationRequest builtRequest = SsoAuthenticationRequest.builder()
            .provider("okta")
            .authorizationCode("okta-code")
            .redirectUri("https://okta.callback.com")
            .state("okta-state")
            .username("okta-user")
            .password("okta-pass")
            .grantType("password")
            .scope("openid")
            .nonce("okta-nonce")
            .codeVerifier("okta-verifier")
            .additionalParams(params)
            .clientId("okta-client")
            .clientSecret("okta-secret")
            .rememberMe(true)
            .sessionTimeout(1800)
            .clientIpAddress("10.0.0.1")
            .userAgent("Chrome/1.0")
            .build();
        
        assertEquals("okta", builtRequest.getProvider());
        assertEquals("okta-code", builtRequest.getAuthorizationCode());
        assertEquals("password", builtRequest.getGrantType());
        assertEquals("openid", builtRequest.getScope());
        assertTrue(builtRequest.isRememberMe());
        assertEquals(1800, builtRequest.getSessionTimeout());
    }

    @Test
    @DisplayName("Test default values")
    void testDefaultValues() {
        SsoAuthenticationRequest defaultRequest = SsoAuthenticationRequest.builder()
            .provider("microsoft")
            .build();
        
        assertEquals("authorization_code", defaultRequest.getGrantType());
        assertEquals("openid profile email", defaultRequest.getScope());
        assertFalse(defaultRequest.isRememberMe());
        assertEquals(3600, defaultRequest.getSessionTimeout());
    }

    @Test
    @DisplayName("Test equals and hashCode")
    void testEqualsAndHashCode() {
        SsoAuthenticationRequest request1 = SsoAuthenticationRequest.builder()
            .provider("microsoft")
            .authorizationCode("code-123")
            .build();
        
        SsoAuthenticationRequest request2 = SsoAuthenticationRequest.builder()
            .provider("microsoft")
            .authorizationCode("code-123")
            .build();
        
        SsoAuthenticationRequest request3 = SsoAuthenticationRequest.builder()
            .provider("google")
            .authorizationCode("code-123")
            .build();
        
        assertEquals(request1, request2);
        assertNotEquals(request1, request3);
        assertEquals(request1.hashCode(), request2.hashCode());
    }

    @Test
    @DisplayName("Exhaustive equals variations")
    void testEqualsVariationsPerField() {
        SsoAuthenticationRequest base = SsoAuthenticationRequest.builder()
            .provider("microsoft")
            .authorizationCode("code-1")
            .redirectUri("r")
            .state("s")
            .username("u")
            .password("p")
            .idToken("id")
            .accessToken("at")
            .refreshToken("rt")
            .grantType("gt")
            .scope("sc")
            .nonce("n")
            .codeVerifier("cv")
            .additionalParams(Map.of("k","v"))
            .clientId("cid")
            .clientSecret("csec")
            .rememberMe(true)
            .sessionTimeout(99)
            .clientIpAddress("1.2.3.4")
            .userAgent("ua")
            .build();

        // For each field, create a copy that differs and assert not equals
        SsoAuthenticationRequest diffProvider = new SsoAuthenticationRequest(
            "google", base.getAuthorizationCode(), base.getRedirectUri(), base.getState(), base.getUsername(), base.getPassword(), base.getIdToken(), base.getAccessToken(), base.getRefreshToken(), base.getGrantType(), base.getScope(), base.getNonce(), base.getCodeVerifier(), base.getAdditionalParams(), base.getClientId(), base.getClientSecret(), base.isRememberMe(), base.getSessionTimeout(), base.getClientIpAddress(), base.getUserAgent()
        );
        assertNotEquals(base, diffProvider);

        SsoAuthenticationRequest diffAuthCode = new SsoAuthenticationRequest(
            base.getProvider(), "code-2", base.getRedirectUri(), base.getState(), base.getUsername(), base.getPassword(), base.getIdToken(), base.getAccessToken(), base.getRefreshToken(), base.getGrantType(), base.getScope(), base.getNonce(), base.getCodeVerifier(), base.getAdditionalParams(), base.getClientId(), base.getClientSecret(), base.isRememberMe(), base.getSessionTimeout(), base.getClientIpAddress(), base.getUserAgent()
        );
        assertNotEquals(base, diffAuthCode);

        SsoAuthenticationRequest diffRedirect = new SsoAuthenticationRequest(
            base.getProvider(), base.getAuthorizationCode(), "r2", base.getState(), base.getUsername(), base.getPassword(), base.getIdToken(), base.getAccessToken(), base.getRefreshToken(), base.getGrantType(), base.getScope(), base.getNonce(), base.getCodeVerifier(), base.getAdditionalParams(), base.getClientId(), base.getClientSecret(), base.isRememberMe(), base.getSessionTimeout(), base.getClientIpAddress(), base.getUserAgent()
        );
        assertNotEquals(base, diffRedirect);

        SsoAuthenticationRequest diffState = new SsoAuthenticationRequest(
            base.getProvider(), base.getAuthorizationCode(), base.getRedirectUri(), "s2", base.getUsername(), base.getPassword(), base.getIdToken(), base.getAccessToken(), base.getRefreshToken(), base.getGrantType(), base.getScope(), base.getNonce(), base.getCodeVerifier(), base.getAdditionalParams(), base.getClientId(), base.getClientSecret(), base.isRememberMe(), base.getSessionTimeout(), base.getClientIpAddress(), base.getUserAgent()
        );
        assertNotEquals(base, diffState);

        SsoAuthenticationRequest diffUsername = new SsoAuthenticationRequest(
            base.getProvider(), base.getAuthorizationCode(), base.getRedirectUri(), base.getState(), "ux", base.getPassword(), base.getIdToken(), base.getAccessToken(), base.getRefreshToken(), base.getGrantType(), base.getScope(), base.getNonce(), base.getCodeVerifier(), base.getAdditionalParams(), base.getClientId(), base.getClientSecret(), base.isRememberMe(), base.getSessionTimeout(), base.getClientIpAddress(), base.getUserAgent()
        );
        assertNotEquals(base, diffUsername);

        SsoAuthenticationRequest diffPassword = new SsoAuthenticationRequest(
            base.getProvider(), base.getAuthorizationCode(), base.getRedirectUri(), base.getState(), base.getUsername(), "px", base.getIdToken(), base.getAccessToken(), base.getRefreshToken(), base.getGrantType(), base.getScope(), base.getNonce(), base.getCodeVerifier(), base.getAdditionalParams(), base.getClientId(), base.getClientSecret(), base.isRememberMe(), base.getSessionTimeout(), base.getClientIpAddress(), base.getUserAgent()
        );
        assertNotEquals(base, diffPassword);

        SsoAuthenticationRequest diffIdToken = new SsoAuthenticationRequest(
            base.getProvider(), base.getAuthorizationCode(), base.getRedirectUri(), base.getState(), base.getUsername(), base.getPassword(), "idx", base.getAccessToken(), base.getRefreshToken(), base.getGrantType(), base.getScope(), base.getNonce(), base.getCodeVerifier(), base.getAdditionalParams(), base.getClientId(), base.getClientSecret(), base.isRememberMe(), base.getSessionTimeout(), base.getClientIpAddress(), base.getUserAgent()
        );
        assertNotEquals(base, diffIdToken);

        SsoAuthenticationRequest diffAccess = new SsoAuthenticationRequest(
            base.getProvider(), base.getAuthorizationCode(), base.getRedirectUri(), base.getState(), base.getUsername(), base.getPassword(), base.getIdToken(), "atx", base.getRefreshToken(), base.getGrantType(), base.getScope(), base.getNonce(), base.getCodeVerifier(), base.getAdditionalParams(), base.getClientId(), base.getClientSecret(), base.isRememberMe(), base.getSessionTimeout(), base.getClientIpAddress(), base.getUserAgent()
        );
        assertNotEquals(base, diffAccess);

        SsoAuthenticationRequest diffRefresh = new SsoAuthenticationRequest(
            base.getProvider(), base.getAuthorizationCode(), base.getRedirectUri(), base.getState(), base.getUsername(), base.getPassword(), base.getIdToken(), base.getAccessToken(), "rtx", base.getGrantType(), base.getScope(), base.getNonce(), base.getCodeVerifier(), base.getAdditionalParams(), base.getClientId(), base.getClientSecret(), base.isRememberMe(), base.getSessionTimeout(), base.getClientIpAddress(), base.getUserAgent()
        );
        assertNotEquals(base, diffRefresh);

        SsoAuthenticationRequest diffGrant = new SsoAuthenticationRequest(
            base.getProvider(), base.getAuthorizationCode(), base.getRedirectUri(), base.getState(), base.getUsername(), base.getPassword(), base.getIdToken(), base.getAccessToken(), base.getRefreshToken(), "password", base.getScope(), base.getNonce(), base.getCodeVerifier(), base.getAdditionalParams(), base.getClientId(), base.getClientSecret(), base.isRememberMe(), base.getSessionTimeout(), base.getClientIpAddress(), base.getUserAgent()
        );
        assertNotEquals(base, diffGrant);

        SsoAuthenticationRequest diffScope = new SsoAuthenticationRequest(
            base.getProvider(), base.getAuthorizationCode(), base.getRedirectUri(), base.getState(), base.getUsername(), base.getPassword(), base.getIdToken(), base.getAccessToken(), base.getRefreshToken(), base.getGrantType(), "openid", base.getNonce(), base.getCodeVerifier(), base.getAdditionalParams(), base.getClientId(), base.getClientSecret(), base.isRememberMe(), base.getSessionTimeout(), base.getClientIpAddress(), base.getUserAgent()
        );
        assertNotEquals(base, diffScope);

        SsoAuthenticationRequest diffNonce = new SsoAuthenticationRequest(
            base.getProvider(), base.getAuthorizationCode(), base.getRedirectUri(), base.getState(), base.getUsername(), base.getPassword(), base.getIdToken(), base.getAccessToken(), base.getRefreshToken(), base.getGrantType(), base.getScope(), "nx", base.getCodeVerifier(), base.getAdditionalParams(), base.getClientId(), base.getClientSecret(), base.isRememberMe(), base.getSessionTimeout(), base.getClientIpAddress(), base.getUserAgent()
        );
        assertNotEquals(base, diffNonce);

        SsoAuthenticationRequest diffCodeVerifier = new SsoAuthenticationRequest(
            base.getProvider(), base.getAuthorizationCode(), base.getRedirectUri(), base.getState(), base.getUsername(), base.getPassword(), base.getIdToken(), base.getAccessToken(), base.getRefreshToken(), base.getGrantType(), base.getScope(), base.getNonce(), "cvx", base.getAdditionalParams(), base.getClientId(), base.getClientSecret(), base.isRememberMe(), base.getSessionTimeout(), base.getClientIpAddress(), base.getUserAgent()
        );
        assertNotEquals(base, diffCodeVerifier);

        SsoAuthenticationRequest diffAdditional = new SsoAuthenticationRequest(
            base.getProvider(), base.getAuthorizationCode(), base.getRedirectUri(), base.getState(), base.getUsername(), base.getPassword(), base.getIdToken(), base.getAccessToken(), base.getRefreshToken(), base.getGrantType(), base.getScope(), base.getNonce(), base.getCodeVerifier(), Map.of("k","vx"), base.getClientId(), base.getClientSecret(), base.isRememberMe(), base.getSessionTimeout(), base.getClientIpAddress(), base.getUserAgent()
        );
        assertNotEquals(base, diffAdditional);

        SsoAuthenticationRequest diffClientId = new SsoAuthenticationRequest(
            base.getProvider(), base.getAuthorizationCode(), base.getRedirectUri(), base.getState(), base.getUsername(), base.getPassword(), base.getIdToken(), base.getAccessToken(), base.getRefreshToken(), base.getGrantType(), base.getScope(), base.getNonce(), base.getCodeVerifier(), base.getAdditionalParams(), "cidx", base.getClientSecret(), base.isRememberMe(), base.getSessionTimeout(), base.getClientIpAddress(), base.getUserAgent()
        );
        assertNotEquals(base, diffClientId);

        SsoAuthenticationRequest diffClientSecret = new SsoAuthenticationRequest(
            base.getProvider(), base.getAuthorizationCode(), base.getRedirectUri(), base.getState(), base.getUsername(), base.getPassword(), base.getIdToken(), base.getAccessToken(), base.getRefreshToken(), base.getGrantType(), base.getScope(), base.getNonce(), base.getCodeVerifier(), base.getAdditionalParams(), base.getClientId(), "csecx", base.isRememberMe(), base.getSessionTimeout(), base.getClientIpAddress(), base.getUserAgent()
        );
        assertNotEquals(base, diffClientSecret);

        SsoAuthenticationRequest diffRemember = new SsoAuthenticationRequest(
            base.getProvider(), base.getAuthorizationCode(), base.getRedirectUri(), base.getState(), base.getUsername(), base.getPassword(), base.getIdToken(), base.getAccessToken(), base.getRefreshToken(), base.getGrantType(), base.getScope(), base.getNonce(), base.getCodeVerifier(), base.getAdditionalParams(), base.getClientId(), base.getClientSecret(), false, base.getSessionTimeout(), base.getClientIpAddress(), base.getUserAgent()
        );
        assertNotEquals(base, diffRemember);

        SsoAuthenticationRequest diffTimeout = new SsoAuthenticationRequest(
            base.getProvider(), base.getAuthorizationCode(), base.getRedirectUri(), base.getState(), base.getUsername(), base.getPassword(), base.getIdToken(), base.getAccessToken(), base.getRefreshToken(), base.getGrantType(), base.getScope(), base.getNonce(), base.getCodeVerifier(), base.getAdditionalParams(), base.getClientId(), base.getClientSecret(), base.isRememberMe(), 100, base.getClientIpAddress(), base.getUserAgent()
        );
        assertNotEquals(base, diffTimeout);

        SsoAuthenticationRequest diffIp = new SsoAuthenticationRequest(
            base.getProvider(), base.getAuthorizationCode(), base.getRedirectUri(), base.getState(), base.getUsername(), base.getPassword(), base.getIdToken(), base.getAccessToken(), base.getRefreshToken(), base.getGrantType(), base.getScope(), base.getNonce(), base.getCodeVerifier(), base.getAdditionalParams(), base.getClientId(), base.getClientSecret(), base.isRememberMe(), base.getSessionTimeout(), "9.9.9.9", base.getUserAgent()
        );
        assertNotEquals(base, diffIp);

        SsoAuthenticationRequest diffUa = new SsoAuthenticationRequest(
            base.getProvider(), base.getAuthorizationCode(), base.getRedirectUri(), base.getState(), base.getUsername(), base.getPassword(), base.getIdToken(), base.getAccessToken(), base.getRefreshToken(), base.getGrantType(), base.getScope(), base.getNonce(), base.getCodeVerifier(), base.getAdditionalParams(), base.getClientId(), base.getClientSecret(), base.isRememberMe(), base.getSessionTimeout(), base.getClientIpAddress(), "ua2"
        );
        assertNotEquals(base, diffUa);
    }

    @Test
    @DisplayName("Test toString")
    void testToString() {
        String toString = request.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("SsoAuthenticationRequest"));
    }

    @Test
    @DisplayName("Equals edge cases and canEqual false")
    void testEqualsEdgeCases() {
        SsoAuthenticationRequest a = SsoAuthenticationRequest.builder()
            .provider("microsoft")
            .authorizationCode("code")
            .build();

        // null comparison
        assertNotEquals(a, null);

        // different class
        assertNotEquals(a, new Object());

        // self equality
        assertEquals(a, a);

        // subclass that overrides canEqual to return false
        class NotEqualSubclass extends SsoAuthenticationRequest {
            NotEqualSubclass() { super(); }
            @Override
            public boolean canEqual(Object other) { return false; }
        }

        NotEqualSubclass sub = new NotEqualSubclass();
        sub.setProvider(a.getProvider());
        sub.setAuthorizationCode(a.getAuthorizationCode());

        // base.equals(sub) should return false because sub.canEqual(base) is false
        assertNotEquals(a, sub);
    }

    @Test
    @DisplayName("Setter coverage and hashCode with nulls")
    void testSettersAndHashCodeNulls() {
        SsoAuthenticationRequest r1 = new SsoAuthenticationRequest();
        // cover setState setter specifically
        r1.setState("some-state");
        assertEquals("some-state", r1.getState());

        // hashCode should handle null fields without throwing
        SsoAuthenticationRequest nullFields1 = new SsoAuthenticationRequest();
        SsoAuthenticationRequest nullFields2 = new SsoAuthenticationRequest();
        assertEquals(nullFields1, nullFields2);
        assertEquals(nullFields1.hashCode(), nullFields2.hashCode());
    }

    @Test
    @DisplayName("Equals behavior when individual fields are null")
    void testEqualsWhenFieldsNull() {
        SsoAuthenticationRequest full = SsoAuthenticationRequest.builder()
            .provider("microsoft")
            .authorizationCode("code-1")
            .redirectUri("r")
            .state("s")
            .username("u")
            .password("p")
            .idToken("id")
            .accessToken("at")
            .refreshToken("rt")
            .grantType("gt")
            .scope("sc")
            .nonce("n")
            .codeVerifier("cv")
            .additionalParams(Map.of("k","v"))
            .clientId("cid")
            .clientSecret("csec")
            .rememberMe(true)
            .sessionTimeout(99)
            .clientIpAddress("1.2.3.4")
            .userAgent("ua")
            .build();

        // provider null
        SsoAuthenticationRequest pNull = new SsoAuthenticationRequest(
            null, full.getAuthorizationCode(), full.getRedirectUri(), full.getState(), full.getUsername(), full.getPassword(), full.getIdToken(), full.getAccessToken(), full.getRefreshToken(), full.getGrantType(), full.getScope(), full.getNonce(), full.getCodeVerifier(), full.getAdditionalParams(), full.getClientId(), full.getClientSecret(), full.isRememberMe(), full.getSessionTimeout(), full.getClientIpAddress(), full.getUserAgent()
        );
        assertNotEquals(full, pNull);
        assertNotEquals(pNull, full);
        pNull.hashCode(); full.hashCode();

        // additionalParams null
        SsoAuthenticationRequest paramsNull = new SsoAuthenticationRequest(
            full.getProvider(), full.getAuthorizationCode(), full.getRedirectUri(), full.getState(), full.getUsername(), full.getPassword(), full.getIdToken(), full.getAccessToken(), full.getRefreshToken(), full.getGrantType(), full.getScope(), full.getNonce(), full.getCodeVerifier(), null, full.getClientId(), full.getClientSecret(), full.isRememberMe(), full.getSessionTimeout(), full.getClientIpAddress(), full.getUserAgent()
        );
        assertNotEquals(full, paramsNull);
        assertNotEquals(paramsNull, full);
        paramsNull.hashCode(); full.hashCode();

        // sessionTimeout null via all-args constructor
        SsoAuthenticationRequest timeoutNull = new SsoAuthenticationRequest(
            full.getProvider(), full.getAuthorizationCode(), full.getRedirectUri(), full.getState(), full.getUsername(), full.getPassword(), full.getIdToken(), full.getAccessToken(), full.getRefreshToken(), full.getGrantType(), full.getScope(), full.getNonce(), full.getCodeVerifier(), full.getAdditionalParams(), full.getClientId(), full.getClientSecret(), full.isRememberMe(), null, full.getClientIpAddress(), full.getUserAgent()
        );
        assertNotEquals(full, timeoutNull);
        assertNotEquals(timeoutNull, full);
        timeoutNull.hashCode(); full.hashCode();
    }

    @Test
    @DisplayName("Iteratively null each field and compare")
    void testIterativeNullFields() {
        Object[] base = new Object[]{
            "microsoft", // provider
            "code-1",    // authorizationCode
            "r",         // redirectUri
            "s",         // state
            "u",         // username
            "p",         // password
            "id",        // idToken
            "at",        // accessToken
            "rt",        // refreshToken
            "gt",        // grantType
            "sc",        // scope
            "n",         // nonce
            "cv",        // codeVerifier
            Map.of("k","v"), // additionalParams
            "cid",       // clientId
            "csec",      // clientSecret
            Boolean.TRUE, // rememberMe (primitive in constructor)
            Integer.valueOf(99), // sessionTimeout
            "1.2.3.4",   // clientIpAddress
            "ua"         // userAgent
        };

        for (int i = 0; i < base.length; i++) {
            // skip primitive boolean index (16) when trying to set null
            if (i == 16) continue;

            Object[] copy = base.clone();
            copy[i] = null;

            SsoAuthenticationRequest a = new SsoAuthenticationRequest(
                (String) base[0], (String) base[1], (String) base[2], (String) base[3], (String) base[4], (String) base[5], (String) base[6], (String) base[7], (String) base[8], (String) base[9], (String) base[10], (String) base[11], (String) base[12], (Map<String,String>) base[13], (String) base[14], (String) base[15], (Boolean) base[16], (Integer) base[17], (String) base[18], (String) base[19]
            );

            SsoAuthenticationRequest b = new SsoAuthenticationRequest(
                (String) copy[0], (String) copy[1], (String) copy[2], (String) copy[3], (String) copy[4], (String) copy[5], (String) copy[6], (String) copy[7], (String) copy[8], (String) copy[9], (String) copy[10], (String) copy[11], (String) copy[12], (Map<String,String>) copy[13], (String) copy[14], (String) copy[15], (Boolean) copy[16], (Integer) copy[17], (String) copy[18], (String) copy[19]
            );

            assertNotEquals(a, b, "Objects should differ when field index " + i + " is null");
            // also ensure inequality is symmetric and hashCode is callable
            assertNotEquals(b, a, "Inequality should be symmetric for field index " + i);
            a.hashCode();
            b.hashCode();
        }
    }

    @Test
    @DisplayName("Both-null fields are equal")
    void testBothNullFieldsEqual() {
        Object[] base = new Object[]{
            "microsoft", // provider
            "code-1",    // authorizationCode
            "r",         // redirectUri
            "s",         // state
            "u",         // username
            "p",         // password
            "id",        // idToken
            "at",        // accessToken
            "rt",        // refreshToken
            "gt",        // grantType
            "sc",        // scope
            "n",         // nonce
            "cv",        // codeVerifier
            Map.of("k","v"), // additionalParams
            "cid",       // clientId
            "csec",      // clientSecret
            Boolean.TRUE, // rememberMe (primitive in constructor)
            Integer.valueOf(99), // sessionTimeout
            "1.2.3.4",   // clientIpAddress
            "ua"         // userAgent
        };

        for (int i = 0; i < base.length; i++) {
            if (i == 16) continue; // skip primitive boolean

            Object[] aVals = base.clone();
            Object[] bVals = base.clone();
            aVals[i] = null;
            bVals[i] = null;

            SsoAuthenticationRequest a = new SsoAuthenticationRequest(
                (String) aVals[0], (String) aVals[1], (String) aVals[2], (String) aVals[3], (String) aVals[4], (String) aVals[5], (String) aVals[6], (String) aVals[7], (String) aVals[8], (String) aVals[9], (String) aVals[10], (String) aVals[11], (String) aVals[12], (Map<String,String>) aVals[13], (String) aVals[14], (String) aVals[15], (Boolean) aVals[16], (Integer) aVals[17], (String) aVals[18], (String) aVals[19]
            );

            SsoAuthenticationRequest b = new SsoAuthenticationRequest(
                (String) bVals[0], (String) bVals[1], (String) bVals[2], (String) bVals[3], (String) bVals[4], (String) bVals[5], (String) bVals[6], (String) bVals[7], (String) bVals[8], (String) bVals[9], (String) bVals[10], (String) bVals[11], (String) bVals[12], (Map<String,String>) bVals[13], (String) bVals[14], (String) bVals[15], (Boolean) bVals[16], (Integer) bVals[17], (String) bVals[18], (String) bVals[19]
            );

            assertEquals(a, b, "Both-null at index " + i + " should be equal");
            assertEquals(a.hashCode(), b.hashCode(), "HashCodes should match when both-null at index " + i);
        }
    }

    @Test
    @DisplayName("Test noArgsConstructor")
    void testNoArgsConstructor() {
        SsoAuthenticationRequest newRequest = new SsoAuthenticationRequest();
        assertNull(newRequest.getProvider());
        assertNull(newRequest.getAuthorizationCode());
    }

    @Test
    @DisplayName("All-fields equality")
    void testAllFieldsEquality() {
        Map<String, String> params = new HashMap<>();
        params.put("k", "v");

        SsoAuthenticationRequest a = new SsoAuthenticationRequest(
            "microsoft", "code-1", "r", "s", "u", "p", "id", "at", "rt",
            "gt", "sc", "n", "cv", params, "cid", "csec", true, 99, "1.2.3.4", "ua"
        );

        SsoAuthenticationRequest b = new SsoAuthenticationRequest(
            "microsoft", "code-1", "r", "s", "u", "p", "id", "at", "rt",
            "gt", "sc", "n", "cv", params, "cid", "csec", true, 99, "1.2.3.4", "ua"
        );

        assertEquals(a, b);
        assertEquals(a.hashCode(), b.hashCode());
    }

    @Test
    @DisplayName("Subclass canEqual true equality")
    void testSubclassCanEqualTrue() {
        SsoAuthenticationRequest base = SsoAuthenticationRequest.builder()
            .provider("microsoft")
            .authorizationCode("code-1")
            .redirectUri("r")
            .state("s")
            .username("u")
            .password("p")
            .idToken("id")
            .accessToken("at")
            .refreshToken("rt")
            .grantType("gt")
            .scope("sc")
            .nonce("n")
            .codeVerifier("cv")
            .additionalParams(Map.of("k", "v"))
            .clientId("cid")
            .clientSecret("csec")
            .rememberMe(true)
            .sessionTimeout(99)
            .clientIpAddress("1.2.3.4")
            .userAgent("ua")
            .build();

        class EqualSubclass extends SsoAuthenticationRequest {
            EqualSubclass() { super(); }
            @Override
            public boolean canEqual(Object other) { return true; }
        }

        EqualSubclass sub = new EqualSubclass();
        sub.setProvider(base.getProvider());
        sub.setAuthorizationCode(base.getAuthorizationCode());
        sub.setRedirectUri(base.getRedirectUri());
        sub.setState(base.getState());
        sub.setUsername(base.getUsername());
        sub.setPassword(base.getPassword());
        sub.setIdToken(base.getIdToken());
        sub.setAccessToken(base.getAccessToken());
        sub.setRefreshToken(base.getRefreshToken());
        sub.setGrantType(base.getGrantType());
        sub.setScope(base.getScope());
        sub.setNonce(base.getNonce());
        sub.setCodeVerifier(base.getCodeVerifier());
        sub.setAdditionalParams(base.getAdditionalParams());
        sub.setClientId(base.getClientId());
        sub.setClientSecret(base.getClientSecret());
        sub.setRememberMe(base.isRememberMe());
        sub.setSessionTimeout(base.getSessionTimeout());
        sub.setClientIpAddress(base.getClientIpAddress());
        sub.setUserAgent(base.getUserAgent());

        assertEquals(base, sub);
        assertEquals(sub, base);
    }

    @Test
    @DisplayName("Equals with different instances but equal contents")
    void testEqualsDifferentInstances() {
        Map<String, String> paramsA = new HashMap<>();
        paramsA.put(new String("k"), new String("v"));

        Map<String, String> paramsB = new HashMap<>();
        paramsB.put(new String("k"), new String("v"));

        SsoAuthenticationRequest a = new SsoAuthenticationRequest(
            new String("microsoft"), new String("code-1"), new String("r"), new String("s"), new String("u"), new String("p"), new String("id"), new String("at"), new String("rt"),
            new String("gt"), new String("sc"), new String("n"), new String("cv"), paramsA, new String("cid"), new String("csec"), true, 99, new String("1.2.3.4"), new String("ua")
        );

        SsoAuthenticationRequest b = new SsoAuthenticationRequest(
            new String("microsoft"), new String("code-1"), new String("r"), new String("s"), new String("u"), new String("p"), new String("id"), new String("at"), new String("rt"),
            new String("gt"), new String("sc"), new String("n"), new String("cv"), paramsB, new String("cid"), new String("csec"), true, 99, new String("1.2.3.4"), new String("ua")
        );

        assertEquals(a, b);
        assertEquals(a.hashCode(), b.hashCode());
    }

    @Test
    @DisplayName("Test all fields")
    void testAllFields() {
        Map<String, String> params = new HashMap<>();
        params.put("custom", "value");
        
        request.setUsername("testuser");
        request.setPassword("testpass");
        request.setIdToken("id-token-123");
        request.setAccessToken("access-token-456");
        request.setRefreshToken("refresh-token-789");
        request.setGrantType("refresh_token");
        request.setScope("openid email");
        request.setNonce("nonce-abc");
        request.setCodeVerifier("verifier-xyz");
        request.setAdditionalParams(params);
        request.setClientId("custom-client");
        request.setClientSecret("custom-secret");
        request.setRememberMe(true);
        request.setSessionTimeout(7200);
        request.setClientIpAddress("127.0.0.1");
        request.setUserAgent("TestAgent/1.0");
        
        assertEquals("testuser", request.getUsername());
        assertEquals("testpass", request.getPassword());
        assertEquals("id-token-123", request.getIdToken());
        assertEquals("access-token-456", request.getAccessToken());
        assertEquals("refresh-token-789", request.getRefreshToken());
        assertEquals("refresh_token", request.getGrantType());
        assertEquals("openid email", request.getScope());
        assertEquals("nonce-abc", request.getNonce());
        assertEquals("verifier-xyz", request.getCodeVerifier());
        assertEquals("custom-client", request.getClientId());
        assertEquals("custom-secret", request.getClientSecret());
        assertTrue(request.isRememberMe());
        assertEquals(7200, request.getSessionTimeout());
        assertEquals("127.0.0.1", request.getClientIpAddress());
        assertEquals("TestAgent/1.0", request.getUserAgent());
        assertNotNull(request.getAdditionalParams());
    }
}
