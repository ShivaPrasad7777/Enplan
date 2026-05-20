package com.iqg.enplan.settings.configuration.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;
import java.util.ArrayList;
import lombok.extern.slf4j.Slf4j;

/**
 * CORS configuration to allow cross-origin requests from the React frontend.
 * This configuration allows requests from configured origins in application.yml.
 */
@Configuration
@Slf4j
public class CorsConfig {

    @Value("${app.cors.allowed-origins:#{T(java.util.Collections).emptyList()}}")
    private List<String> allowedOrigins;

    @Value("${app.cors.allowed-methods:GET,POST,PUT,DELETE,OPTIONS,PATCH}")
    private String allowedMethods;

    @Value("${app.cors.allowed-headers:*}")
    private String allowedHeaders;

    @Value("${app.cors.allow-credentials:true}")
    private boolean allowCredentials;

    @Value("${app.cors.max-age:3600}")
    private long maxAge;

    /**
     * CORS configuration using CorsConfigurationSource.
     * This provides centralized CORS configuration from application.yml.
     */
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        
        // Build a mutable copy of configured origins (the injected list may be immutable)
        List<String> origins = (allowedOrigins == null) ? new ArrayList<>() : new ArrayList<>(allowedOrigins);

        // If none configured, default to localhost patterns
        if (origins.isEmpty()) {
            origins.addAll(Arrays.asList(
                    "http://localhost:*",
                    "http://127.0.0.1:*"
            ));
        }

        // Add wildcard pattern to help with local/dev preflight tests (temporary)
        if (!origins.contains("*")) {
            origins.add("*");
        }

        configuration.setAllowedOriginPatterns(origins);
        
        // Allow HTTP methods from configuration
        configuration.setAllowedMethods(Arrays.asList(allowedMethods.split(",")));
        
        // Allow headers from configuration
        if ("*".equals(allowedHeaders)) {
            configuration.addAllowedHeader("*");
        } else {
            configuration.setAllowedHeaders(Arrays.asList(allowedHeaders.split(",")));
        }
        
        // Allow credentials (cookies, authorization headers)
        configuration.setAllowCredentials(allowCredentials);
        
        // Set max age for preflight requests
        configuration.setMaxAge(maxAge);

        // Log resolved CORS configuration for debugging
        try {
            log.info("CORS configuration - allowedOriginPatterns={} allowedMethods={} allowCredentials={}",
                    allowedOrigins, allowedMethods, allowCredentials);
        } catch (Exception ex) {
            // avoid failing startup due to logging
            log.warn("Failed to log CORS config", ex);
        }
        
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        // Register a specific configuration for the SAML capture endpoint that allows null origin
        CorsConfiguration samlCaptureConfig = new CorsConfiguration();
        // allow the literal 'null' origin (some SAML form posts may present Origin: null)
        List<String> samlAllowedOrigins = new ArrayList<>();
        samlAllowedOrigins.add("null");
        // also include configured origins so browser-posts from localhost still work
        if (origins != null && !origins.isEmpty()) {
            samlAllowedOrigins.addAll(origins);
        }
        // Also allow wildcard for SAML capture during local testing
        if (!samlAllowedOrigins.contains("*")) {
            samlAllowedOrigins.add("*");
        }
        samlCaptureConfig.setAllowedOriginPatterns(samlAllowedOrigins);
        samlCaptureConfig.setAllowedMethods(Arrays.asList(allowedMethods.split(",")));
        if ("*".equals(allowedHeaders)) {
            samlCaptureConfig.addAllowedHeader("*");
        } else {
            samlCaptureConfig.setAllowedHeaders(Arrays.asList(allowedHeaders.split(",")));
        }
        samlCaptureConfig.setAllowCredentials(allowCredentials);
        samlCaptureConfig.setMaxAge(maxAge);

        // Register specific mapping first
        source.registerCorsConfiguration("/api/sso/saml/capture", samlCaptureConfig);

        // Fallback general configuration
        source.registerCorsConfiguration("/**", configuration);
        
        return source;
    }
}

