package com.iqg.enplan.settings.configuration.util;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Test class for MicrosoftSamlUrlBuilder.
 */
@DisplayName("MicrosoftSamlUrlBuilder Tests")
class MicrosoftSamlUrlBuilderTest {

    @Test
    @DisplayName("Test isLauncherUrl - Launcher URL")
    void testIsLauncherUrl_LauncherUrl() {
        boolean result = MicrosoftSamlUrlBuilder.isLauncherUrl(
            "https://launcher.myapps.microsoft.com/"
        );
        assertTrue(result);
    }

    @Test
    @DisplayName("Test isLauncherUrl - MyApplications URL")
    void testIsLauncherUrl_MyApplicationsUrl() {
        boolean result = MicrosoftSamlUrlBuilder.isLauncherUrl(
            "https://myapplications.microsoft.com/"
        );
        assertTrue(result);
    }

    @Test
    @DisplayName("Test isLauncherUrl - Regular URL")
    void testIsLauncherUrl_RegularUrl() {
        boolean result = MicrosoftSamlUrlBuilder.isLauncherUrl(
            "https://login.microsoftonline.com/"
        );
        assertFalse(result);
    }

    @Test
    @DisplayName("Test isLauncherUrl - Null input")
    void testIsLauncherUrl_NullInput() {
        boolean result = MicrosoftSamlUrlBuilder.isLauncherUrl(null);
        assertFalse(result);
    }

    @Test
    @DisplayName("Test isLauncherUrl - Empty string")
    void testIsLauncherUrl_EmptyString() {
        boolean result = MicrosoftSamlUrlBuilder.isLauncherUrl("");
        assertFalse(result);
    }

    @Test
    @DisplayName("Test buildLauncherUrl - Without state")
    void testBuildLauncherUrl_WithoutState() {
        String launcherUrl = "https://launcher.myapps.microsoft.com/";
        String result = MicrosoftSamlUrlBuilder.buildLauncherUrl(launcherUrl, null);
        
        assertEquals(launcherUrl, result);
    }

    @Test
    @DisplayName("Test buildLauncherUrl - With state")
    void testBuildLauncherUrl_WithState() {
        String launcherUrl = "https://launcher.myapps.microsoft.com/";
        String state = "state-123";
        String result = MicrosoftSamlUrlBuilder.buildLauncherUrl(launcherUrl, state);
        
        assertNotNull(result);
        assertTrue(result.contains("state="));
        assertTrue(result.contains(state));
    }

    @Test
    @DisplayName("Test buildLauncherUrl - With state and existing query parameters")
    void testBuildLauncherUrl_WithStateAndExistingQueryParams() {
        String launcherUrl = "https://launcher.myapps.microsoft.com/?param=value";
        String state = "state-123";
        String result = MicrosoftSamlUrlBuilder.buildLauncherUrl(launcherUrl, state);
        
        assertNotNull(result);
        assertTrue(result.contains("&state="));
        assertTrue(result.contains(state));
    }

    @Test
    @DisplayName("Test buildLauncherUrl - Empty state")
    void testBuildLauncherUrl_EmptyState() {
        String launcherUrl = "https://launcher.myapps.microsoft.com/";
        String result = MicrosoftSamlUrlBuilder.buildLauncherUrl(launcherUrl, "");
        
        assertEquals(launcherUrl, result);
    }

    @Test
    @DisplayName("Test buildLauncherUrl - Invalid URL throws exception")
    void testBuildLauncherUrl_InvalidUrlThrowsException() {
        String invalidUrl = "https://login.microsoftonline.com/";
        
        assertThrows(IllegalArgumentException.class, () -> {
            MicrosoftSamlUrlBuilder.buildLauncherUrl(invalidUrl, "state-123");
        });
    }

    @Test
    @DisplayName("Test buildLauncherUrl - State encoding")
    void testBuildLauncherUrl_StateEncoding() {
        String launcherUrl = "https://launcher.myapps.microsoft.com/";
        String state = "state with spaces";
        String result = MicrosoftSamlUrlBuilder.buildLauncherUrl(launcherUrl, state);
        
        assertNotNull(result);
        assertTrue(result.contains("state="));
        // State should be URL encoded
        assertTrue(result.contains("%20") || result.contains("+"));
    }
}

