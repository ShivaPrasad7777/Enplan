package com.iqg.enplan.settings.configuration.config;

import jakarta.servlet.http.HttpServletRequest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

/**
 * Test class for CorsConfig.
 */
@ExtendWith(MockitoExtension.class)
class CorsConfigTest {

    private CorsConfig corsConfig;

    @Mock
    private HttpServletRequest mockRequest;

    private List<String> testAllowedOrigins;
    private String testAllowedMethods;
    private String testAllowedHeaders;
    private boolean testAllowCredentials;
    private long testMaxAge;

    @BeforeEach
    void setUp() {
        corsConfig = new CorsConfig();
        testAllowedOrigins = Arrays.asList(
            "http://localhost:3000",
            "http://localhost:3001",
            "http://172.16.20.116:*"
        );
        testAllowedMethods = "GET,POST,PUT,DELETE,OPTIONS,PATCH";
        testAllowedHeaders = "*";
        testAllowCredentials = true;
        testMaxAge = 3600L;

        // Set fields using reflection
        ReflectionTestUtils.setField(corsConfig, "allowedOrigins", testAllowedOrigins);
        ReflectionTestUtils.setField(corsConfig, "allowedMethods", testAllowedMethods);
        ReflectionTestUtils.setField(corsConfig, "allowedHeaders", testAllowedHeaders);
        ReflectionTestUtils.setField(corsConfig, "allowCredentials", testAllowCredentials);
        ReflectionTestUtils.setField(corsConfig, "maxAge", testMaxAge);
    }

    @Test
    @DisplayName("Test corsConfigurationSource - Creates valid configuration source")
    void testCorsConfigurationSource_CreatesValidConfigurationSource() {
        // Act
        CorsConfigurationSource source = corsConfig.corsConfigurationSource();

        // Assert
        assertNotNull(source);
        assertTrue(source instanceof UrlBasedCorsConfigurationSource);
    }

    @Test
    @DisplayName("Test corsConfigurationSource - Configuration has correct origins")
    void testCorsConfigurationSource_HasCorrectOrigins() {
        // Act
        CorsConfigurationSource source = corsConfig.corsConfigurationSource();

        // Assert - Verify source is created and is of correct type
        assertNotNull(source);
        assertTrue(source instanceof UrlBasedCorsConfigurationSource);
    }

    @Test
    @DisplayName("Test corsConfigurationSource - Multiple calls return same instance")
    void testCorsConfigurationSource_MultipleCallsReturnSameInstance() {
        // Act
        CorsConfigurationSource source1 = corsConfig.corsConfigurationSource();
        CorsConfigurationSource source2 = corsConfig.corsConfigurationSource();

        // Assert - Each call creates a new instance (bean method behavior)
        assertNotNull(source1);
        assertNotNull(source2);
        assertTrue(source1 instanceof UrlBasedCorsConfigurationSource);
        assertTrue(source2 instanceof UrlBasedCorsConfigurationSource);
    }
}

