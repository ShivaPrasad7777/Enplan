package com.iqg.enplan.settings.configuration.dto;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

class SsoAuthenticationResponseTest {

    private SsoAuthenticationResponse response;

    @BeforeEach
    void setUp() {
        response = SsoAuthenticationResponse.builder()
            .success(true)
            .userId("user-123")
            .email("user@example.com")
            .displayName("John Doe")
            .build();
    }

    @Test
    @DisplayName("Test valid response")
    void testValidResponse() {
        assertTrue(response.isSuccess());
        assertEquals("user-123", response.getUserId());
        assertEquals("user@example.com", response.getEmail());
        assertEquals("John Doe", response.getDisplayName());
    }

    @Test
    @DisplayName("Test allArgsConstructor")
    void testAllArgsConstructor() {
        Set<String> scopes = new HashSet<>();
        scopes.add("openid");
        scopes.add("profile");
        
        Set<String> roles = new HashSet<>();
        roles.add("user");
        roles.add("admin");
        
        Map<String, Object> claims = new HashMap<>();
        claims.put("claim1", "value1");
        
        Map<String, String> customAttrs = new HashMap<>();
        customAttrs.put("attr1", "value1");
        
        LocalDateTime now = LocalDateTime.now();
        SsoAuthenticationResponse newResponse = new SsoAuthenticationResponse(
            true, "user-456", "test@example.com", "Jane Smith",
            "Jane", "Smith", "https://photo.com", "google",
            "access-123", "id-456", "refresh-789", "Bearer",
            3600L, now, now.plusDays(30), scopes, roles, claims,
            "session-123", now, "ERROR_CODE", "Error message",
            "Error description", "org-123", "Org Name", true,
            true, "mfa", "en-US", "UTC", false, "https://redirect.com",
            customAttrs
        );
        
        assertTrue(newResponse.isSuccess());
        assertEquals("user-456", newResponse.getUserId());
        assertEquals("test@example.com", newResponse.getEmail());
        assertEquals("Jane Smith", newResponse.getDisplayName());
        assertEquals("Jane", newResponse.getFirstName());
        assertEquals("Smith", newResponse.getLastName());
        assertEquals("https://photo.com", newResponse.getProfilePictureUrl());
        assertEquals("google", newResponse.getProvider());
        assertEquals("access-123", newResponse.getAccessToken());
        assertEquals("id-456", newResponse.getIdToken());
        assertEquals("refresh-789", newResponse.getRefreshToken());
        assertEquals("Bearer", newResponse.getTokenType());
        assertEquals(3600L, newResponse.getExpiresIn());
        assertTrue(newResponse.isEmailVerified());
        assertTrue(newResponse.isMfaEnabled());
        assertEquals("mfa", newResponse.getAuthenticationMethod());
        assertEquals("en-US", newResponse.getLocale());
        assertEquals("UTC", newResponse.getTimeZone());
        assertFalse(newResponse.isFirstLogin());
    }

    @Test
    @DisplayName("Test builder pattern")
    void testBuilderPattern() {
        Set<String> scopes = new HashSet<>();
        scopes.add("openid");
        
        SsoAuthenticationResponse builtResponse = SsoAuthenticationResponse.builder()
            .success(true)
            .userId("builder-user")
            .email("builder@example.com")
            .displayName("Builder User")
            .firstName("Builder")
            .lastName("User")
            .provider("microsoft")
            .accessToken("builder-token")
            .tokenType("Bearer")
            .expiresIn(1800L)
            .grantedScopes(scopes)
            .emailVerified(true)
            .mfaEnabled(false)
            .build();
        
        assertTrue(builtResponse.isSuccess());
        assertEquals("builder-user", builtResponse.getUserId());
        assertEquals("builder@example.com", builtResponse.getEmail());
        assertEquals("Builder User", builtResponse.getDisplayName());
        assertEquals("Bearer", builtResponse.getTokenType());
        assertTrue(builtResponse.isEmailVerified());
        assertFalse(builtResponse.isMfaEnabled());
    }

    @Test
    @DisplayName("Test default values")
    void testDefaultValues() {
        SsoAuthenticationResponse defaultResponse = SsoAuthenticationResponse.builder()
            .success(true)
            .build();
        
        assertEquals("Bearer", defaultResponse.getTokenType());
        assertNotNull(defaultResponse.getAuthenticatedAt());
        assertFalse(defaultResponse.isEmailVerified());
        assertFalse(defaultResponse.isMfaEnabled());
        assertFalse(defaultResponse.isFirstLogin());
    }

    @Test
    @DisplayName("Test failed static method - single error message")
    void testFailedSingleMessage() {
        SsoAuthenticationResponse failed = SsoAuthenticationResponse.failed("Authentication failed");
        
        assertFalse(failed.isSuccess());
        assertEquals("Authentication failed", failed.getErrorMessage());
        assertNotNull(failed.getAuthenticatedAt());
    }

    @Test
    @DisplayName("Test failed static method - with error details")
    void testFailedWithDetails() {
        SsoAuthenticationResponse failed = SsoAuthenticationResponse.failed(
            "INVALID_CREDENTIALS",
            "Invalid username or password",
            "The provided credentials do not match any user account"
        );
        
        assertFalse(failed.isSuccess());
        assertEquals("INVALID_CREDENTIALS", failed.getErrorCode());
        assertEquals("Invalid username or password", failed.getErrorMessage());
        assertEquals("The provided credentials do not match any user account", failed.getErrorDescription());
        assertNotNull(failed.getAuthenticatedAt());
    }

    @Test
    @DisplayName("Test equals and hashCode")
    void testEqualsAndHashCode() {
        SsoAuthenticationResponse response1 = SsoAuthenticationResponse.builder()
            .success(true)
            .userId("user-1")
            .email("test@example.com")
            .build();
        
        SsoAuthenticationResponse response2 = SsoAuthenticationResponse.builder()
            .success(true)
            .userId("user-1")
            .email("test@example.com")
            .build();
        
        SsoAuthenticationResponse response3 = SsoAuthenticationResponse.builder()
            .success(true)
            .userId("user-2")
            .email("test@example.com")
            .build();
        
        assertEquals(response1, response2);
        assertNotEquals(response1, response3);
        assertEquals(response1.hashCode(), response2.hashCode());
    }

    @Test
    @DisplayName("Test toString")
    void testToString() {
        String toString = response.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("SsoAuthenticationResponse"));
    }

    @Test
    @DisplayName("Test noArgsConstructor")
    void testNoArgsConstructor() {
        SsoAuthenticationResponse newResponse = new SsoAuthenticationResponse();
        assertFalse(newResponse.isSuccess());
        assertNull(newResponse.getUserId());
    }

    @Test
    @DisplayName("Test all fields with different values")
    void testAllFields() {
        Set<String> scopes = new HashSet<>();
        scopes.add("openid");
        scopes.add("profile");
        scopes.add("email");
        
        Set<String> roles = new HashSet<>();
        roles.add("ROLE_USER");
        roles.add("ROLE_ADMIN");
        
        Map<String, Object> claims = new HashMap<>();
        claims.put("sub", "user-123");
        claims.put("email_verified", true);
        
        Map<String, String> customAttrs = new HashMap<>();
        customAttrs.put("department", "IT");
        customAttrs.put("location", "NYC");
        
        LocalDateTime expiresAt = LocalDateTime.now().plusHours(1);
        LocalDateTime refreshExpiresAt = LocalDateTime.now().plusDays(30);
        
        response.setFirstName("John");
        response.setLastName("Doe");
        response.setProfilePictureUrl("https://example.com/photo.jpg");
        response.setIdToken("id-token-123");
        response.setRefreshToken("refresh-token-456");
        response.setExpiresIn(3600L);
        response.setAccessTokenExpiresAt(expiresAt);
        response.setRefreshTokenExpiresAt(refreshExpiresAt);
        response.setGrantedScopes(scopes);
        response.setRoles(roles);
        response.setAdditionalClaims(claims);
        response.setSessionId("session-789");
        response.setOrganizationId("org-123");
        response.setOrganizationName("Example Corp");
        response.setEmailVerified(true);
        response.setMfaEnabled(true);
        response.setAuthenticationMethod("password");
        response.setLocale("en-US");
        response.setTimeZone("America/New_York");
        response.setFirstLogin(true);
        response.setRedirectUrl("https://app.example.com/dashboard");
        response.setCustomAttributes(customAttrs);
        
        assertEquals("John", response.getFirstName());
        assertEquals("Doe", response.getLastName());
        assertEquals("https://example.com/photo.jpg", response.getProfilePictureUrl());
        assertEquals("id-token-123", response.getIdToken());
        assertEquals("refresh-token-456", response.getRefreshToken());
        assertEquals(3600L, response.getExpiresIn());
        assertEquals(expiresAt, response.getAccessTokenExpiresAt());
        assertEquals(refreshExpiresAt, response.getRefreshTokenExpiresAt());
        assertEquals(3, response.getGrantedScopes().size());
        assertEquals(2, response.getRoles().size());
        assertEquals("session-789", response.getSessionId());
        assertEquals("org-123", response.getOrganizationId());
        assertEquals("Example Corp", response.getOrganizationName());
        assertTrue(response.isEmailVerified());
        assertTrue(response.isMfaEnabled());
        assertEquals("password", response.getAuthenticationMethod());
        assertEquals("en-US", response.getLocale());
        assertEquals("America/New_York", response.getTimeZone());
        assertTrue(response.isFirstLogin());
        assertEquals("https://app.example.com/dashboard", response.getRedirectUrl());
        assertEquals(2, response.getCustomAttributes().size());
    }

    @Test
    @DisplayName("Exhaustive equals permutations to cover branches")
    void testEqualsExhaustivePermutations() {
        SsoAuthenticationResponse base = SsoAuthenticationResponse.builder()
            .success(true)
            .userId("user-1")
            .email("a@b.com")
            .displayName("Name")
            .firstName("F")
            .lastName("L")
            .profilePictureUrl("pic")
            .provider("prov")
            .accessToken("at")
            .idToken("id")
            .refreshToken("rt")
            .tokenType("Bearer")
            .expiresIn(1000L)
            .sessionId("s")
            .errorCode("E")
            .errorMessage("M")
            .errorDescription("D")
            .organizationId("org")
            .organizationName("orgName")
            .emailVerified(true)
            .mfaEnabled(true)
            .authenticationMethod("auth")
            .locale("en")
            .timeZone("tz")
            .firstLogin(true)
            .redirectUrl("rurl")
            .build();

        // identical copy should be equal
        SsoAuthenticationResponse same = SsoAuthenticationResponse.builder()
            .success(true)
            .userId("user-1")
            .email("a@b.com")
            .displayName("Name")
            .firstName("F")
            .lastName("L")
            .profilePictureUrl("pic")
            .provider("prov")
            .accessToken("at")
            .idToken("id")
            .refreshToken("rt")
            .tokenType("Bearer")
            .expiresIn(1000L)
            .sessionId("s")
            .errorCode("E")
            .errorMessage("M")
            .errorDescription("D")
            .organizationId("org")
            .organizationName("orgName")
            .emailVerified(true)
            .mfaEnabled(true)
            .authenticationMethod("auth")
            .locale("en")
            .timeZone("tz")
            .firstLogin(true)
            .redirectUrl("rurl")
            .build();

        assertEquals(base, same);

        // change each field one by one and assert inequality
        SsoAuthenticationResponse diff;

        diff = SsoAuthenticationResponse.builder()
            .success(false)
            .userId("user-1").email("a@b.com").displayName("Name").build();
        assertNotEquals(base, diff);

        diff = SsoAuthenticationResponse.builder().success(true).userId("other").email("a@b.com").build();
        assertNotEquals(base, diff);

        diff = SsoAuthenticationResponse.builder().success(true).userId("user-1").email("other@b.com").build();
        assertNotEquals(base, diff);

        diff = SsoAuthenticationResponse.builder().success(true).userId("user-1").email("a@b.com").displayName("Other").build();
        assertNotEquals(base, diff);

        // Null vs value checks
        diff = SsoAuthenticationResponse.builder()
            .success(true).userId(null).email("a@b.com").displayName("Name").build();
        assertNotEquals(base, diff);

        diff = SsoAuthenticationResponse.builder()
            .success(true).userId("user-1").email(null).displayName("Name").build();
        assertNotEquals(base, diff);

        // canEqual asymmetry: subclass that returns false for canEqual
        SsoAuthenticationResponse sub = new SsoAuthenticationResponse() {
            @Override
            public boolean canEqual(Object other) {
                return false;
            }
        };
        // equals may be asymmetric, ensure it doesn't throw and returns a boolean
        base.equals(sub);
        sub.equals(base);
    }

    @Test
    @DisplayName("Test equals/hashCode with nulls and differences for every field")
    void testEqualsNullsAndDifferences() {
        LocalDateTime now = LocalDateTime.now();
        Set<String> scopes = new HashSet<>(); scopes.add("s");
        Set<String> roles = new HashSet<>(); roles.add("r");
        Map<String, Object> claims = new HashMap<>(); claims.put("k", "v");
        Map<String, String> custom = new HashMap<>(); custom.put("k2", "v2");

        SsoAuthenticationResponse full = SsoAuthenticationResponse.builder()
            .success(true)
            .userId("uid")
            .email("e@e.com")
            .displayName("dn")
            .firstName("fn")
            .lastName("ln")
            .profilePictureUrl("pic")
            .provider("prov")
            .accessToken("at")
            .idToken("id")
            .refreshToken("rt")
            .tokenType("Bearer")
            .expiresIn(10L)
            .accessTokenExpiresAt(now)
            .refreshTokenExpiresAt(now)
            .grantedScopes(scopes)
            .roles(roles)
            .additionalClaims(claims)
            .sessionId("s")
            .authenticatedAt(now)
            .errorCode("EC")
            .errorMessage("EM")
            .errorDescription("ED")
            .organizationId("org")
            .organizationName("orgN")
            .emailVerified(true)
            .mfaEnabled(true)
            .authenticationMethod("auth")
            .locale("en")
            .timeZone("tz")
            .firstLogin(true)
            .redirectUrl("r")
            .customAttributes(custom)
            .build();

        // helper to start from full values
        java.util.function.Function<SsoAuthenticationResponse, SsoAuthenticationResponse.SsoAuthenticationResponseBuilder> bld =
            (src) -> SsoAuthenticationResponse.builder()
                .success(src.isSuccess())
                .userId(src.getUserId())
                .email(src.getEmail())
                .displayName(src.getDisplayName())
                .firstName(src.getFirstName())
                .lastName(src.getLastName())
                .profilePictureUrl(src.getProfilePictureUrl())
                .provider(src.getProvider())
                .accessToken(src.getAccessToken())
                .idToken(src.getIdToken())
                .refreshToken(src.getRefreshToken())
                .tokenType(src.getTokenType())
                .expiresIn(src.getExpiresIn())
                .accessTokenExpiresAt(src.getAccessTokenExpiresAt())
                .refreshTokenExpiresAt(src.getRefreshTokenExpiresAt())
                .grantedScopes(src.getGrantedScopes())
                .roles(src.getRoles())
                .additionalClaims(src.getAdditionalClaims())
                .sessionId(src.getSessionId())
                .authenticatedAt(src.getAuthenticatedAt())
                .errorCode(src.getErrorCode())
                .errorMessage(src.getErrorMessage())
                .errorDescription(src.getErrorDescription())
                .organizationId(src.getOrganizationId())
                .organizationName(src.getOrganizationName())
                .emailVerified(src.isEmailVerified())
                .mfaEnabled(src.isMfaEnabled())
                .authenticationMethod(src.getAuthenticationMethod())
                .locale(src.getLocale())
                .timeZone(src.getTimeZone())
                .firstLogin(src.isFirstLogin())
                .redirectUrl(src.getRedirectUrl())
                .customAttributes(src.getCustomAttributes());

        // identical copy
        SsoAuthenticationResponse copy = bld.apply(full).build();
        assertEquals(full, copy);
        assertEquals(full.hashCode(), copy.hashCode());

        // toggle booleans
        SsoAuthenticationResponse diffBool = bld.apply(full).emailVerified(!full.isEmailVerified()).build();
        assertNotEquals(full, diffBool);

        diffBool = bld.apply(full).mfaEnabled(!full.isMfaEnabled()).build();
        assertNotEquals(full, diffBool);

        diffBool = bld.apply(full).firstLogin(!full.isFirstLogin()).build();
        assertNotEquals(full, diffBool);

        diffBool = bld.apply(full).success(!full.isSuccess()).build();
        assertNotEquals(full, diffBool);

        // for each object/string field, null vs value and value vs other
        String[] stringFields = new String[]{"userId","email","displayName","firstName","lastName","profilePictureUrl","provider","accessToken","idToken","refreshToken","tokenType","sessionId","errorCode","errorMessage","errorDescription","organizationId","organizationName","authenticationMethod","locale","timeZone","redirectUrl"};
        for (String field : stringFields) {
            SsoAuthenticationResponse withNull = copyByField(bld, full, field, null);
            assertNotEquals(full, withNull, "Expected inequality when field " + field + " is null");

            SsoAuthenticationResponse bothNull1 = copyByField(bld, full, field, null);
            SsoAuthenticationResponse bothNull2 = copyByField(bld, full, field, null);
            assertEquals(bothNull1, bothNull2, "Both null for " + field + " should be equal");

            SsoAuthenticationResponse otherVal = copyByField(bld, full, field, "DIFF");
            assertNotEquals(full, otherVal, "Different value for " + field + " should be not equal");
        }

        // non-string/object fields
        SsoAuthenticationResponse nullLong = bld.apply(full).expiresIn(null).build();
        assertNotEquals(full, nullLong);

        SsoAuthenticationResponse nullDates = bld.apply(full).accessTokenExpiresAt(null).refreshTokenExpiresAt(null).build();
        assertNotEquals(full, nullDates);

        SsoAuthenticationResponse nullSets = bld.apply(full).grantedScopes(null).roles(null).build();
        assertNotEquals(full, nullSets);

        SsoAuthenticationResponse nullMaps = bld.apply(full).additionalClaims(null).customAttributes(null).build();
        assertNotEquals(full, nullMaps);

        // different class
        assertNotEquals(full, new Object());

        // canEqual false path
        SsoAuthenticationResponse sub = new SsoAuthenticationResponse() {
            @Override
            public boolean canEqual(Object other) { return false; }
        };
        assertNotEquals(full, sub);
    }

    private SsoAuthenticationResponse copyByField(java.util.function.Function<SsoAuthenticationResponse, SsoAuthenticationResponse.SsoAuthenticationResponseBuilder> bld,
                                                 SsoAuthenticationResponse src, String field, String value) {
        SsoAuthenticationResponse.SsoAuthenticationResponseBuilder builder = bld.apply(src);
        switch (field) {
            case "userId": return builder.userId(value).build();
            case "email": return builder.email(value).build();
            case "displayName": return builder.displayName(value).build();
            case "firstName": return builder.firstName(value).build();
            case "lastName": return builder.lastName(value).build();
            case "profilePictureUrl": return builder.profilePictureUrl(value).build();
            case "provider": return builder.provider(value).build();
            case "accessToken": return builder.accessToken(value).build();
            case "idToken": return builder.idToken(value).build();
            case "refreshToken": return builder.refreshToken(value).build();
            case "tokenType": return builder.tokenType(value).build();
            case "sessionId": return builder.sessionId(value).build();
            case "errorCode": return builder.errorCode(value).build();
            case "errorMessage": return builder.errorMessage(value).build();
            case "errorDescription": return builder.errorDescription(value).build();
            case "organizationId": return builder.organizationId(value).build();
            case "organizationName": return builder.organizationName(value).build();
            case "authenticationMethod": return builder.authenticationMethod(value).build();
            case "locale": return builder.locale(value).build();
            case "timeZone": return builder.timeZone(value).build();
            case "redirectUrl": return builder.redirectUrl(value).build();
            default: return builder.build();
        }
    }

    @Test
    @DisplayName("Equals both directions for null and different values")
    void testEqualsBothDirectionsNullAndDifferent() {
        LocalDateTime now = LocalDateTime.now();
        Set<String> scopes = new HashSet<>(); scopes.add("s");
        Set<String> roles = new HashSet<>(); roles.add("r");
        Map<String, Object> claims = new HashMap<>(); claims.put("k", "v");
        Map<String, String> custom = new HashMap<>(); custom.put("k2", "v2");

        SsoAuthenticationResponse full = SsoAuthenticationResponse.builder()
            .success(true)
            .userId("uid")
            .email("e@e.com")
            .displayName("dn")
            .firstName("fn")
            .lastName("ln")
            .profilePictureUrl("pic")
            .provider("prov")
            .accessToken("at")
            .idToken("id")
            .refreshToken("rt")
            .tokenType("Bearer")
            .expiresIn(10L)
            .accessTokenExpiresAt(now)
            .refreshTokenExpiresAt(now)
            .grantedScopes(scopes)
            .roles(roles)
            .additionalClaims(claims)
            .sessionId("s")
            .authenticatedAt(now)
            .errorCode("EC")
            .errorMessage("EM")
            .errorDescription("ED")
            .organizationId("org")
            .organizationName("orgN")
            .emailVerified(true)
            .mfaEnabled(true)
            .authenticationMethod("auth")
            .locale("en")
            .timeZone("tz")
            .firstLogin(true)
            .redirectUrl("r")
            .customAttributes(custom)
            .build();

        java.util.function.Function<SsoAuthenticationResponse, SsoAuthenticationResponse.SsoAuthenticationResponseBuilder> bld =
            (src) -> SsoAuthenticationResponse.builder()
                .success(src.isSuccess())
                .userId(src.getUserId())
                .email(src.getEmail())
                .displayName(src.getDisplayName())
                .firstName(src.getFirstName())
                .lastName(src.getLastName())
                .profilePictureUrl(src.getProfilePictureUrl())
                .provider(src.getProvider())
                .accessToken(src.getAccessToken())
                .idToken(src.getIdToken())
                .refreshToken(src.getRefreshToken())
                .tokenType(src.getTokenType())
                .expiresIn(src.getExpiresIn())
                .accessTokenExpiresAt(src.getAccessTokenExpiresAt())
                .refreshTokenExpiresAt(src.getRefreshTokenExpiresAt())
                .grantedScopes(src.getGrantedScopes())
                .roles(src.getRoles())
                .additionalClaims(src.getAdditionalClaims())
                .sessionId(src.getSessionId())
                .authenticatedAt(src.getAuthenticatedAt())
                .errorCode(src.getErrorCode())
                .errorMessage(src.getErrorMessage())
                .errorDescription(src.getErrorDescription())
                .organizationId(src.getOrganizationId())
                .organizationName(src.getOrganizationName())
                .emailVerified(src.isEmailVerified())
                .mfaEnabled(src.isMfaEnabled())
                .authenticationMethod(src.getAuthenticationMethod())
                .locale(src.getLocale())
                .timeZone(src.getTimeZone())
                .firstLogin(src.isFirstLogin())
                .redirectUrl(src.getRedirectUrl())
                .customAttributes(src.getCustomAttributes());

        String[] stringFields = new String[]{"userId","email","displayName","firstName","lastName","profilePictureUrl","provider","accessToken","idToken","refreshToken","tokenType","sessionId","errorCode","errorMessage","errorDescription","organizationId","organizationName","authenticationMethod","locale","timeZone","redirectUrl"};
        for (String field : stringFields) {
            SsoAuthenticationResponse a = copyByField(bld, full, field, null);
            SsoAuthenticationResponse b = copyByField(bld, full, field, "DIFF");
            // both directions
            assertFalse(full.equals(a), "full.equals(a) should be false for field " + field);
            assertFalse(a.equals(full), "a.equals(full) should be false for field " + field);
            assertFalse(full.equals(b), "full.equals(b) should be false for field " + field);
            assertFalse(b.equals(full), "b.equals(full) should be false for field " + field);
        }

        // non-string/object fields both directions
        SsoAuthenticationResponse aLongNull = bld.apply(full).expiresIn(null).build();
        assertFalse(full.equals(aLongNull));
        assertFalse(aLongNull.equals(full));

        SsoAuthenticationResponse aDatesNull = bld.apply(full).accessTokenExpiresAt(null).refreshTokenExpiresAt(null).build();
        assertFalse(full.equals(aDatesNull));
        assertFalse(aDatesNull.equals(full));

        SsoAuthenticationResponse aSetsNull = bld.apply(full).grantedScopes(null).roles(null).build();
        assertFalse(full.equals(aSetsNull));
        assertFalse(aSetsNull.equals(full));

        SsoAuthenticationResponse aMapsNull = bld.apply(full).additionalClaims(null).customAttributes(null).build();
        assertFalse(full.equals(aMapsNull));
        assertFalse(aMapsNull.equals(full));
    }
}

