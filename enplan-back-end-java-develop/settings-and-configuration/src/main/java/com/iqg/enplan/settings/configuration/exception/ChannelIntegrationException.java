package com.iqg.enplan.settings.configuration.exception;

/**
 * Exception thrown when channel integration operations fail.
 * This exception is used for errors related to Slack, Microsoft Teams,
 * and other channel integrations such as credential validation,
 * notification sending, and webhook validation.
 */
public class ChannelIntegrationException extends RuntimeException {

    private static final String DEFAULT_ERROR_CODE = "CHANNEL_INTEGRATION_ERROR";

    private final String provider;
    private final String errorCode;

    /**
     * Constructs a new ChannelIntegrationException with the specified detail message.
     *
     * @param message the detail message
     */
    public ChannelIntegrationException(String message) {
        super(message);
        this.provider = null;
        this.errorCode = DEFAULT_ERROR_CODE;
    }

    /**
     * Constructs a new ChannelIntegrationException with the specified detail message and cause.
     *
     * @param message the detail message
     * @param cause the cause of the exception
     */
    public ChannelIntegrationException(String message, Throwable cause) {
        super(message, cause);
        this.provider = null;
        this.errorCode = DEFAULT_ERROR_CODE;
    }

    /**
     * Constructs a new ChannelIntegrationException with the specified detail message and provider.
     *
     * @param message the detail message
     * @param provider the channel provider (e.g., "SLACK", "TEAMS")
     */
    public ChannelIntegrationException(String message, String provider) {
        super(message);
        this.provider = provider;
        this.errorCode = DEFAULT_ERROR_CODE;
    }

    /**
     * Constructs a new ChannelIntegrationException with the specified detail message,
     * provider, and cause.
     *
     * @param message the detail message
     * @param provider the channel provider (e.g., "SLACK", "TEAMS")
     * @param cause the cause of the exception
     */
    public ChannelIntegrationException(String message, String provider, Throwable cause) {
        super(message, cause);
        this.provider = provider;
        this.errorCode = DEFAULT_ERROR_CODE;
    }

    /**
     * Constructs a new ChannelIntegrationException with the specified detail message,
     * error code, and provider.
     *
     * @param message the detail message
     * @param errorCode the specific error code
     * @param provider the channel provider (e.g., "SLACK", "TEAMS")
     */
    public ChannelIntegrationException(String message, String errorCode, String provider) {
        super(message);
        this.errorCode = errorCode;
        this.provider = provider;
    }

    /**
     * Gets the channel provider associated with this exception.
     *
     * @return the provider name, or null if not specified
     */
    public String getProvider() {
        return provider;
    }

    /**
     * Gets the error code associated with this exception.
     *
     * @return the error code
     */
    public String getErrorCode() {
        return errorCode;
    }
}

