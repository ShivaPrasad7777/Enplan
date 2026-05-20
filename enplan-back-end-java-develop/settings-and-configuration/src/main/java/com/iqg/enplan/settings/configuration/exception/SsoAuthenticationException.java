package com.iqg.enplan.settings.configuration.exception;

/**
 * Exception thrown when SSO authentication fails.
 * This exception is used to handle various SSO authentication errors
 * such as invalid tokens, expired sessions, or provider-specific errors.
 */
public class SsoAuthenticationException extends RuntimeException {

    private final String errorCode;
    private final String provider;

    /**
     * Constructs a new SsoAuthenticationException with the specified detail message.
     *
     * @param message the detail message
     */
    public SsoAuthenticationException(String message) {
        super(message);
        this.errorCode = "SSO_AUTH_ERROR";
        this.provider = null;
    }

    /**
     * Constructs a new SsoAuthenticationException with the specified detail message and cause.
     *
     * @param message the detail message
     * @param cause the cause of the exception
     */
    public SsoAuthenticationException(String message, Throwable cause) {
        super(message, cause);
        this.errorCode = "SSO_AUTH_ERROR";
        this.provider = null;
    }

    /**
     * Constructs a new SsoAuthenticationException with the specified detail message,
     * error code, and provider.
     *
     * @param message the detail message
     * @param errorCode the specific error code
     * @param provider the SSO provider name
     */
    public SsoAuthenticationException(String message, String errorCode, String provider) {
        super(message);
        this.errorCode = errorCode;
        this.provider = provider;
    }

    /**
     * Constructs a new SsoAuthenticationException with the specified detail message,
     * cause, error code, and provider.
     *
     * @param message the detail message
     * @param cause the cause of the exception
     * @param errorCode the specific error code
     * @param provider the SSO provider name
     */
    public SsoAuthenticationException(String message, Throwable cause, String errorCode, String provider) {
        super(message, cause);
        this.errorCode = errorCode;
        this.provider = provider;
    }

    /**
     * Gets the error code associated with this exception.
     *
     * @return the error code
     */
    public String getErrorCode() {
        return errorCode;
    }

    /**
     * Gets the SSO provider associated with this exception.
     *
     * @return the provider name, or null if not specified
     */
    public String getProvider() {
        return provider;
    }
}
