package com.iqg.enplan.settings.configuration.exception;

/**
 * Exception thrown when SSO configuration is invalid or missing.
 * This exception is used to handle configuration-related errors
 * such as missing required fields, invalid URLs, or malformed certificates.
 */
public class SsoConfigurationException extends RuntimeException {

    private final String configField;
    private final Long configId;

    /**
     * Constructs a new SsoConfigurationException with the specified detail message.
     *
     * @param message the detail message
     */
    public SsoConfigurationException(String message) {
        super(message);
        this.configField = null;
        this.configId = null;
    }

    /**
     * Constructs a new SsoConfigurationException with the specified detail message and cause.
     *
     * @param message the detail message
     * @param cause the cause of the exception
     */
    public SsoConfigurationException(String message, Throwable cause) {
        super(message, cause);
        this.configField = null;
        this.configId = null;
    }

    /**
     * Constructs a new SsoConfigurationException with the specified detail message
     * and configuration field that caused the error.
     *
     * @param message the detail message
     * @param configField the configuration field that caused the error
     */
    public SsoConfigurationException(String message, String configField) {
        super(message);
        this.configField = configField;
        this.configId = null;
    }

    /**
     * Constructs a new SsoConfigurationException with the specified detail message,
     * configuration field, and configuration ID.
     *
     * @param message the detail message
     * @param configField the configuration field that caused the error
     * @param configId the ID of the configuration that has the error
     */
    public SsoConfigurationException(String message, String configField, Long configId) {
        super(message);
        this.configField = configField;
        this.configId = configId;
    }

    /**
     * Gets the configuration field associated with this exception.
     *
     * @return the configuration field name, or null if not specified
     */
    public String getConfigField() {
        return configField;
    }

    /**
     * Gets the configuration ID associated with this exception.
     *
     * @return the configuration ID, or null if not specified
     */
    public Long getConfigId() {
        return configId;
    }
}
