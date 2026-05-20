package com.iqg.enplan.commons.config;

import org.junit.jupiter.api.Test;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

import static org.junit.jupiter.api.Assertions.*;
import static org.junit.jupiter.api.Assertions.assertNotNull;

 class AuthPropertiesTest {
    private AuthProperties authProperties = new AuthProperties();

    // Test constants
    private static final String TEST_VIEW_CREATOR_URL = "https://example.com/view-creator";
    private static final String UPDATED_VIEW_CREATOR_URL = "https://newexample.com/view-creator";

    @Test
    void testDefaultConstructor() {
        // Verify that a new instance can be created
        assertNotNull(authProperties);
    }

    @Test
    void testSetAndGetUrl() {
        // Test setting and getting URL
        authProperties.setUrl(TEST_VIEW_CREATOR_URL);

        // Verify that the URL was set correctly
        assertEquals(TEST_VIEW_CREATOR_URL, authProperties.getUrl());
    }

    @Test
    void testMultipleUrlUpdates() {
        // Test multiple URL updates
        authProperties.setUrl(TEST_VIEW_CREATOR_URL);
        assertEquals(TEST_VIEW_CREATOR_URL, authProperties.getUrl());

        authProperties.setUrl(UPDATED_VIEW_CREATOR_URL);
        assertEquals(UPDATED_VIEW_CREATOR_URL, authProperties.getUrl());
    }

    @Test
    void testNullAndEmptyUrls() {
        // Test setting null URL
        authProperties.setUrl(null);
        assertNull(authProperties.getUrl());

        // Test setting empty URL
        authProperties.setUrl("");
        assertEquals("", authProperties.getUrl());
    }

    @Test
    void testClassAnnotations() {
        // Verify @Configuration annotation
        assertTrue(ViewCreatorProperties.class.isAnnotationPresent(Configuration.class),
                "@Configuration annotation should be present");

        // Verify @ConfigurationProperties annotation
        assertTrue(ViewCreatorProperties.class.isAnnotationPresent(ConfigurationProperties.class),
                "@ConfigurationProperties annotation should be present");

        // Check ConfigurationProperties prefix
        ConfigurationProperties configProps =
                ViewCreatorProperties.class.getAnnotation(ConfigurationProperties.class);
        assertEquals("app.external.view-creator", configProps.prefix(),
                "ConfigurationProperties prefix should match");
    }

    @Test
    void testToString() {
        // Set URL
        authProperties.setUrl(TEST_VIEW_CREATOR_URL);

        // Get toString representation
        String toStringResult = authProperties.toString();

        assertNotNull(toStringResult);
    }
}
