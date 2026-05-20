package com.iqg.enplan.commons.config;

import jakarta.validation.constraints.NotBlank;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

/**
 * Configuration properties for the external authentication service.
 *
 * This class captures configuration details for an external authentication service,
 * specifically the URL endpoint used for authentication.
 *
 * The properties are bound from configuration files using Spring's @ConfigurationProperties,
 * with a prefix of "app.external.auth".
 */
@Configuration
@ConfigurationProperties(prefix = "app.external.auth")
public class AuthProperties {
    /**
     * The URL endpoint for the external authentication service.
     *
     * This field is marked as required and cannot be blank.
     * If no URL is provided, a validation error will be triggered
     * with the message "Authentication service URL must be specified".
     */
    @NotBlank(message = "Authentication service URL must be specified")
    private String url;

    /**
     * Retrieves the URL for the authentication service.
     *
     * @return The configured URL for authentication
     */
    public String getUrl() {
        return url;
    }

    /**
     * Sets the URL for the authentication service.
     *
     * @param url The URL to be used for authentication
     */
    public void setUrl(String url) {
        this.url = url;
    }
}
