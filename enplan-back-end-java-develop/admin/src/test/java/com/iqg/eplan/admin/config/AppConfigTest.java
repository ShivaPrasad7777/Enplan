package com.iqg.eplan.admin.config;

import org.junit.jupiter.api.Test;
import org.springframework.web.client.RestTemplate;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Unit tests for {@link AppConfig}.
 * <p>
 * Ensures that the RestTemplate bean configuration
 * is correctly implemented and behaves as expected.
 * </p>
 */
class AppConfigTest {

    /**
     * Test the restTemplate() method to verify:
     * 1. Bean creation
     * 2. Return type
     * 3. Bean instantiation
     */
    @Test
    void testRestTemplateBean() {
        // Arrange
        AppConfig appConfig = new AppConfig();

        // Act
        RestTemplate restTemplate = appConfig.restTemplate();

        // Assert
        // Verify that RestTemplate is not null
        assertNotNull(restTemplate, "RestTemplate bean should not be null");

        // Verify the correct type of RestTemplate
        assertTrue(restTemplate instanceof RestTemplate,
                "Bean should be an instance of RestTemplate");
    }

    /**
     * Test multiple invocations of restTemplate() method
     * to ensure consistent bean creation
     */
    @Test
    void testRestTemplateConsistency() {
        // Arrange
        AppConfig appConfig = new AppConfig();

        // Act
        RestTemplate restTemplate1 = appConfig.restTemplate();
        RestTemplate restTemplate2 = appConfig.restTemplate();

        // Assert
        // Verify that multiple invocations create different instances
        assertNotSame(restTemplate1, restTemplate2,
                "Multiple invocations should create new RestTemplate instances");
    }

    /**
     * Comprehensive test to verify RestTemplate configuration
     * and basic method availability
     */
    @Test
    void testRestTemplateConfiguration() {
        // Arrange
        AppConfig appConfig = new AppConfig();

        // Act
        RestTemplate restTemplate = appConfig.restTemplate();

        // Assert
        // Verify key methods are available
        assertDoesNotThrow(() -> {
            // Check basic RestTemplate methods
            restTemplate.getInterceptors();
            restTemplate.getMessageConverters();
            restTemplate.getErrorHandler();
        }, "RestTemplate should support basic configuration methods");
    }

    /**
     * Test to verify that the @Bean annotation is present
     * and correctly configured
     */
    @Test
    void testRestTemplateAnnotation() {
        // Arrange & Act
        try {
            // Use reflection to find the restTemplate method
            java.lang.reflect.Method method =
                    AppConfig.class.getMethod("restTemplate");

            // Assert
            // Verify @Bean annotation is present
            assertTrue(method.isAnnotationPresent(org.springframework.context.annotation.Bean.class),
                    "@Bean annotation should be present on restTemplate method");
        } catch (NoSuchMethodException e) {
            fail("RestTemplate method not found");
        }
    }

    /**
     * Edge case test to verify RestTemplate behavior
     * with potential configuration scenarios
     */
    @Test
    void testRestTemplateEdgeCases() {
        // Arrange
        AppConfig appConfig = new AppConfig();

        // Act
        RestTemplate restTemplate = appConfig.restTemplate();

        // Assert
        // Verify default configurations
        assertAll(
                () -> assertNotNull(restTemplate.getMessageConverters(),
                        "Message converters should be initialized"),
                () -> assertTrue(restTemplate.getMessageConverters().size() > 0,
                        "At least one message converter should be present"),
                () -> assertNotNull(restTemplate.getInterceptors(),
                        "Interceptors list should be initialized")
        );
    }
}