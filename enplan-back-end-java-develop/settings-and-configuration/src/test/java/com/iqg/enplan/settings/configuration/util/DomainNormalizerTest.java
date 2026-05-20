package com.iqg.enplan.settings.configuration.util;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Test class for DomainNormalizer.
 */
@DisplayName("DomainNormalizer Tests")
class DomainNormalizerTest {

    @Test
    @DisplayName("Test normalizeDomain - HTTPS URL")
    void testNormalizeDomain_HttpsUrl() {
        String result = DomainNormalizer.normalizeDomain("https://iqgateway.com");
        assertEquals("iqgateway.com", result);
    }

    @Test
    @DisplayName("Test normalizeDomain - HTTP URL")
    void testNormalizeDomain_HttpUrl() {
        String result = DomainNormalizer.normalizeDomain("http://iqgateway.com");
        assertEquals("iqgateway.com", result);
    }

    @Test
    @DisplayName("Test normalizeDomain - URL with www")
    void testNormalizeDomain_WithWww() {
        String result = DomainNormalizer.normalizeDomain("https://www.iqgateway.com");
        assertEquals("iqgateway.com", result);
    }

    @Test
    @DisplayName("Test normalizeDomain - URL with path")
    void testNormalizeDomain_WithPath() {
        String result = DomainNormalizer.normalizeDomain("http://www.iqgateway.com/path/to/resource");
        assertEquals("iqgateway.com", result);
    }

    @Test
    @DisplayName("Test normalizeDomain - URL with query parameters")
    void testNormalizeDomain_WithQueryParams() {
        // Note: normalizeDomain only removes paths (after /), not query parameters (after ?)
        String result = DomainNormalizer.normalizeDomain("https://iqgateway.com?param=value");
        assertEquals("iqgateway.com?param=value", result);
    }

    @Test
    @DisplayName("Test normalizeDomain - URL with port")
    void testNormalizeDomain_WithPort() {
        String result = DomainNormalizer.normalizeDomain("https://iqgateway.com:8080");
        assertEquals("iqgateway.com", result);
    }

    @Test
    @DisplayName("Test normalizeDomain - Already normalized domain")
    void testNormalizeDomain_AlreadyNormalized() {
        String result = DomainNormalizer.normalizeDomain("iqgateway.com");
        assertEquals("iqgateway.com", result);
    }

    @Test
    @DisplayName("Test normalizeDomain - Null input")
    void testNormalizeDomain_NullInput() {
        String result = DomainNormalizer.normalizeDomain(null);
        assertNull(result);
    }

    @Test
    @DisplayName("Test normalizeDomain - Empty string")
    void testNormalizeDomain_EmptyString() {
        String result = DomainNormalizer.normalizeDomain("");
        assertEquals("", result);
    }

    @Test
    @DisplayName("Test normalizeDomain - Whitespace only")
    void testNormalizeDomain_WhitespaceOnly() {
        String result = DomainNormalizer.normalizeDomain("   ");
        assertEquals("", result.trim());
    }

    @Test
    @DisplayName("Test normalizeDomain - URL with trailing slash")
    void testNormalizeDomain_WithTrailingSlash() {
        String result = DomainNormalizer.normalizeDomain("https://iqgateway.com/");
        assertEquals("iqgateway.com", result);
    }

    @Test
    @DisplayName("Test normalizeDomain - URL with trailing dot")
    void testNormalizeDomain_WithTrailingDot() {
        String result = DomainNormalizer.normalizeDomain("iqgateway.com.");
        assertEquals("iqgateway.com", result);
    }

    @Test
    @DisplayName("Test normalizeDomain - Complex URL")
    void testNormalizeDomain_ComplexUrl() {
        String result = DomainNormalizer.normalizeDomain("https://www.iqgateway.com:8080/path/to/resource?param=value#fragment");
        assertEquals("iqgateway.com", result);
    }

    @Test
    @DisplayName("Test getUrlSeparator - URL without query parameters")
    void testGetUrlSeparator_WithoutQueryParams() {
        String result = DomainNormalizer.getUrlSeparator("https://example.com/path");
        assertEquals("?", result);
    }

    @Test
    @DisplayName("Test getUrlSeparator - URL with query parameters")
    void testGetUrlSeparator_WithQueryParams() {
        String result = DomainNormalizer.getUrlSeparator("https://example.com/path?param=value");
        assertEquals("&", result);
    }

    @Test
    @DisplayName("Test getUrlSeparator - URL with empty query")
    void testGetUrlSeparator_WithEmptyQuery() {
        String result = DomainNormalizer.getUrlSeparator("https://example.com/path?");
        assertEquals("&", result);
    }

    @Test
    @DisplayName("Test getUrlSeparator - Multiple query parameters")
    void testGetUrlSeparator_MultipleQueryParams() {
        String result = DomainNormalizer.getUrlSeparator("https://example.com/path?param1=value1&param2=value2");
        assertEquals("&", result);
    }
}

