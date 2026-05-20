package com.iqg.enplan.commons.config;

import org.junit.jupiter.api.Test;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

import static org.junit.jupiter.api.Assertions.*;

class ViewCreatorPropertiesTest {
    private ViewCreatorProperties viewCreatorProperties = new ViewCreatorProperties();

    // Test constants
    private static final String TEST_VIEW_CREATOR_URL = "https://example.com/view-creator";
    private static final String UPDATED_VIEW_CREATOR_URL = "https://newexample.com/view-creator";

    @Test
    void testDefaultConstructor() {
        // Verify that a new instance can be created
        assertNotNull(viewCreatorProperties);
    }

    @Test
    void testSetAndGetUrl() {
        // Test setting and getting URL
        viewCreatorProperties.setUrl(TEST_VIEW_CREATOR_URL);

        // Verify that the URL was set correctly
        assertEquals(TEST_VIEW_CREATOR_URL, viewCreatorProperties.getUrl());
    }

    @Test
    void testMultipleUrlUpdates() {
        // Test multiple URL updates
        viewCreatorProperties.setUrl(TEST_VIEW_CREATOR_URL);
        assertEquals(TEST_VIEW_CREATOR_URL, viewCreatorProperties.getUrl());

        viewCreatorProperties.setUrl(UPDATED_VIEW_CREATOR_URL);
        assertEquals(UPDATED_VIEW_CREATOR_URL, viewCreatorProperties.getUrl());
    }

    @Test
    void testNullAndEmptyUrls() {
        // Test setting null URL
        viewCreatorProperties.setUrl(null);
        assertNull(viewCreatorProperties.getUrl());

        // Test setting empty URL
        viewCreatorProperties.setUrl("");
        assertEquals("", viewCreatorProperties.getUrl());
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
        viewCreatorProperties.setUrl(TEST_VIEW_CREATOR_URL);

        // Get toString representation
        String toStringResult = viewCreatorProperties.toString();

      assertNotNull(toStringResult);
    }
}