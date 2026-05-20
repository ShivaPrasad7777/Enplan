package com.iqg.enplan.commons.config;

import jakarta.validation.constraints.NotBlank;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

/**
 * Configuration properties for the external view creator service.
 *
 * This class captures configuration details for an external view creation service,
 * specifically the URL endpoint used for view creation.
 *
 * The properties are bound from configuration files using Spring's @ConfigurationProperties,
 * with a prefix of "app.external.view-creator".
 *
 * @author [Your Name]
 * @version 1.0
 * @since [Date/Version]
 */
@Configuration
@ConfigurationProperties(prefix = "app.external.view-creator")
public class ViewCreatorProperties {
    /**
     * The URL endpoint for the external view creator service.
     *
     * This field is marked as required and cannot be blank.
     * If no URL is provided, a validation error will be triggered
     * with the message "View creator URL must be specified".
     */
    @NotBlank(message = "View creator URL must be specified")
    private String url;

    /**
     * Retrieves the URL for the view creator service.
     *
     * @return The configured URL for the view creator
     */
    public String getUrl() {
        return url;
    }

    /**
     * Sets the URL for the view creator service.
     *
     * @param url The URL to be used for view creation
     */
    public void setUrl(String url) {
        this.url = url;
    }
}
