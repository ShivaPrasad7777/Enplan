package com.iqg.enplan.settings.configuration.util;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Test class for MicrosoftTenantIdExtractor.
 */
@DisplayName("MicrosoftTenantIdExtractor Tests")
class MicrosoftTenantIdExtractorTest {

    @Test
    @DisplayName("Test extractTenantId - Standard login URL")
    void testExtractTenantId_StandardLoginUrl() {
        String result = MicrosoftTenantIdExtractor.extractTenantId(
            "https://login.microsoftonline.com/tenant-id-123/oauth2/v2.0/authorize"
        );
        assertEquals("tenant-id-123", result);
    }

    @Test
    @DisplayName("Test extractTenantId - Login URL with query parameters")
    void testExtractTenantId_LoginUrlWithQueryParams() {
        String result = MicrosoftTenantIdExtractor.extractTenantId(
            "https://login.microsoftonline.com/tenant-id-123?param=value"
        );
        assertEquals("tenant-id-123", result);
    }

    @Test
    @DisplayName("Test extractTenantId - Login URL with fragment")
    void testExtractTenantId_LoginUrlWithFragment() {
        String result = MicrosoftTenantIdExtractor.extractTenantId(
            "https://login.microsoftonline.com/tenant-id-123#fragment"
        );
        assertEquals("tenant-id-123", result);
    }

    @Test
    @DisplayName("Test extractTenantId - Launcher URL with tenantId parameter")
    void testExtractTenantId_LauncherUrlWithTenantId() {
        String result = MicrosoftTenantIdExtractor.extractTenantId(
            "https://launcher.myapps.microsoft.com/?tenantId=tenant-id-123"
        );
        assertEquals("tenant-id-123", result);
    }

    @Test
    @DisplayName("Test extractTenantId - Launcher URL with multiple parameters")
    void testExtractTenantId_LauncherUrlWithMultipleParams() {
        String result = MicrosoftTenantIdExtractor.extractTenantId(
            "https://launcher.myapps.microsoft.com/?param1=value1&tenantId=tenant-id-123&param2=value2"
        );
        assertEquals("tenant-id-123", result);
    }

    @Test
    @DisplayName("Test extractTenantId - MyApplications URL")
    void testExtractTenantId_MyApplicationsUrl() {
        String result = MicrosoftTenantIdExtractor.extractTenantId(
            "https://myapplications.microsoft.com/?tenantId=tenant-id-123"
        );
        assertEquals("tenant-id-123", result);
    }

    @Test
    @DisplayName("Test extractTenantId - URL encoded tenant ID")
    void testExtractTenantId_UrlEncodedTenantId() {
        String result = MicrosoftTenantIdExtractor.extractTenantId(
            "https://launcher.myapps.microsoft.com/?tenantId=tenant%2Did%2D123"
        );
        assertEquals("tenant-id-123", result);
    }

    @Test
    @DisplayName("Test extractTenantId - Null input")
    void testExtractTenantId_NullInput() {
        String result = MicrosoftTenantIdExtractor.extractTenantId(null);
        assertEquals("common", result);
    }

    @Test
    @DisplayName("Test extractTenantId - Empty string")
    void testExtractTenantId_EmptyString() {
        String result = MicrosoftTenantIdExtractor.extractTenantId("");
        assertEquals("common", result);
    }

    @Test
    @DisplayName("Test extractTenantId - Invalid URL")
    void testExtractTenantId_InvalidUrl() {
        String result = MicrosoftTenantIdExtractor.extractTenantId("https://example.com");
        assertEquals("common", result);
    }

    @Test
    @DisplayName("Test extractTenantId - Launcher URL without tenantId parameter")
    void testExtractTenantId_LauncherUrlWithoutTenantId() {
        String result = MicrosoftTenantIdExtractor.extractTenantId(
            "https://launcher.myapps.microsoft.com/?param=value"
        );
        assertEquals("common", result);
    }

    @Test
    @DisplayName("Test extractTenantId - Common tenant")
    void testExtractTenantId_CommonTenant() {
        String result = MicrosoftTenantIdExtractor.extractTenantId(
            "https://login.microsoftonline.com/common/oauth2/v2.0/authorize"
        );
        assertEquals("common", result);
    }
}

