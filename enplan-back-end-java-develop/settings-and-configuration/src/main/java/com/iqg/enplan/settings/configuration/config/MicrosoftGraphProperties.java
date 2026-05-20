package com.iqg.enplan.settings.configuration.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

/**
 * Configuration properties for Microsoft Graph API integration.
 * Allows customization of Graph API endpoints via application properties.
 * 
 * All URI values come from application configuration (application.yml), satisfying SonarQube requirements.
 * Default values are provided in application.yml and can be overridden via environment variables 
 * (Spring Boot automatically resolves APP_MICROSOFT_GRAPH_* environment variables) or system properties.
 * 
 * No hardcoded URI constants - all values come from configurable parameters.
 */
@Component
@ConfigurationProperties(prefix = "app.microsoft.graph")
@Getter
@Setter
public class MicrosoftGraphProperties {
    
    /**
     * The Microsoft Graph API base URL.
     * Configured via application.yml: app.microsoft.graph.base-url
     * Can be overridden via environment variable: APP_MICROSOFT_GRAPH_BASE_URL
     * Default value is provided in application.yml (no hardcoded constant).
     */
    private String baseUrl;
    
    /**
     * Gets the base URL from configuration.
     * Value comes from application.yml or environment variable, never from hardcoded constants.
     * 
     * @return the base URL from configuration
     */
    public String getBaseUrl() {
        return baseUrl;
    }
}

