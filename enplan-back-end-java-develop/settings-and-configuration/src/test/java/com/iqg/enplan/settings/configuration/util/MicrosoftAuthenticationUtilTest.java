package com.iqg.enplan.settings.configuration.util;

import com.microsoft.aad.msal4j.ConfidentialClientApplication;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.net.MalformedURLException;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Test class for MicrosoftAuthenticationUtil.
 */
@DisplayName("MicrosoftAuthenticationUtil Tests")
class MicrosoftAuthenticationUtilTest {

    @Test
    @DisplayName("Test extractAuthorizationCode - Plain code")
    void testExtractAuthorizationCode_PlainCode() {
        String code = "abc123";
        String result = MicrosoftAuthenticationUtil.extractAuthorizationCode(code);
        assertEquals("abc123", result);
    }

    @Test
    @DisplayName("Test extractAuthorizationCode - Code with whitespace")
    void testExtractAuthorizationCode_CodeWithWhitespace() {
        String code = "  abc123  ";
        String result = MicrosoftAuthenticationUtil.extractAuthorizationCode(code);
        assertEquals("abc123", result);
    }

    @Test
    @DisplayName("Test extractAuthorizationCode - URL format with code parameter")
    void testExtractAuthorizationCode_UrlFormatWithCode() {
        String url = "?code=abc123&state=xyz";
        String result = MicrosoftAuthenticationUtil.extractAuthorizationCode(url);
        assertEquals("abc123", result);
    }

    @Test
    @DisplayName("Test extractAuthorizationCode - URL format with code and multiple parameters")
    void testExtractAuthorizationCode_UrlFormatWithMultipleParams() {
        String url = "?param1=value1&code=abc123&param2=value2";
        String result = MicrosoftAuthenticationUtil.extractAuthorizationCode(url);
        assertEquals("abc123", result);
    }

    @Test
    @DisplayName("Test extractAuthorizationCode - Null input")
    void testExtractAuthorizationCode_NullInput() {
        String result = MicrosoftAuthenticationUtil.extractAuthorizationCode(null);
        assertNull(result);
    }

    @Test
    @DisplayName("Test parseScopes - Null scope uses default")
    void testParseScopes_NullScopeUsesDefault() {
        Set<String> result = MicrosoftAuthenticationUtil.parseScopes(null, true);
        assertNotNull(result);
        assertFalse(result.isEmpty());
        assertTrue(result.contains("https://graph.microsoft.com/.default"));
    }

    @Test
    @DisplayName("Test parseScopes - Empty scope uses default")
    void testParseScopes_EmptyScopeUsesDefault() {
        Set<String> result = MicrosoftAuthenticationUtil.parseScopes("", true);
        assertNotNull(result);
        assertFalse(result.isEmpty());
    }

    @Test
    @DisplayName("Test parseScopes - Valid scope string")
    void testParseScopes_ValidScopeString() {
        String scope = "openid profile email";
        Set<String> result = MicrosoftAuthenticationUtil.parseScopes(scope, false);
        
        assertNotNull(result);
        assertEquals(3, result.size());
        assertTrue(result.contains("openid"));
        assertTrue(result.contains("profile"));
        assertTrue(result.contains("email"));
    }

    @Test
    @DisplayName("Test parseScopes - Scope with whitespace")
    void testParseScopes_ScopeWithWhitespace() {
        String scope = "  openid   profile   email  ";
        Set<String> result = MicrosoftAuthenticationUtil.parseScopes(scope, false);
        
        assertNotNull(result);
        assertEquals(3, result.size());
    }

    @Test
    @DisplayName("Test parseScopes - Default scope parameter")
    void testParseScopes_DefaultScopeParameter() {
        Set<String> result = MicrosoftAuthenticationUtil.parseScopes(null);
        assertNotNull(result);
        assertFalse(result.isEmpty());
    }

    @Test
    @DisplayName("Test buildConfidentialClientApplication - Basic parameters")
    void testBuildConfidentialClientApplication_BasicParameters() throws MalformedURLException {
        ConfidentialClientApplication app = MicrosoftAuthenticationUtil.buildConfidentialClientApplication(
            "tenant-id-123",
            "client-id-456",
            null,
            "client-secret-789",
            null
        );
        
        assertNotNull(app);
    }

    @Test
    @DisplayName("Test buildConfidentialClientApplication - With request client ID")
    void testBuildConfidentialClientApplication_WithRequestClientId() throws MalformedURLException {
        ConfidentialClientApplication app = MicrosoftAuthenticationUtil.buildConfidentialClientApplication(
            "tenant-id-123",
            "config-client-id",
            "request-client-id",
            "client-secret-789",
            null
        );
        
        assertNotNull(app);
    }

    @Test
    @DisplayName("Test buildConfidentialClientApplication - With request client secret")
    void testBuildConfidentialClientApplication_WithRequestClientSecret() throws MalformedURLException {
        ConfidentialClientApplication app = MicrosoftAuthenticationUtil.buildConfidentialClientApplication(
            "tenant-id-123",
            "client-id-456",
            null,
            "config-client-secret",
            "request-client-secret"
        );
        
        assertNotNull(app);
    }

    @Test
    @DisplayName("Test buildConfidentialClientApplication - Common tenant")
    void testBuildConfidentialClientApplication_CommonTenant() throws MalformedURLException {
        ConfidentialClientApplication app = MicrosoftAuthenticationUtil.buildConfidentialClientApplication(
            "common",
            "client-id-456",
            null,
            "client-secret-789",
            null
        );
        
        assertNotNull(app);
    }
}

