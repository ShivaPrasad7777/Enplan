package com.iqg.enplan.settings.configuration.exception;

/**
 * Exception thrown when credential validation fails.
 * This exception is used for errors related to validating
 * API tokens, OAuth tokens, webhook URLs, and other credentials.
 */
public class CredentialValidationException extends RuntimeException {

    private static final String DEFAULT_ERROR_CODE = "CREDENTIAL_VALIDATION_ERROR";

    private final String credentialType;
    private final String errorCode;

    /**
     * Constructs a new CredentialValidationException with the specified detail message.
     *
     * @param message the detail message
     */
    public CredentialValidationException(String message) {
        super(message);
        this.credentialType = null;
        this.errorCode = DEFAULT_ERROR_CODE;
    }

    /**
     * Constructs a new CredentialValidationException with the specified detail message and cause.
     *
     * @param message the detail message
     * @param cause the cause of the exception
     */
    public CredentialValidationException(String message, Throwable cause) {
        super(message, cause);
        this.credentialType = null;
        this.errorCode = DEFAULT_ERROR_CODE;
    }

    /**
     * Constructs a new CredentialValidationException with the specified detail message
     * and credential type.
     *
     * @param message the detail message
     * @param credentialType the type of credential (e.g., "OAUTH_TOKEN", "WEBHOOK_URL")
     */
    public CredentialValidationException(String message, String credentialType) {
        super(message);
        this.credentialType = credentialType;
        this.errorCode = DEFAULT_ERROR_CODE;
    }

    /**
     * Constructs a new CredentialValidationException with the specified detail message,
     * credential type, and cause.
     *
     * @param message the detail message
     * @param credentialType the type of credential (e.g., "OAUTH_TOKEN", "WEBHOOK_URL")
     * @param cause the cause of the exception
     */
    public CredentialValidationException(String message, String credentialType, Throwable cause) {
        super(message, cause);
        this.credentialType = credentialType;
        this.errorCode = DEFAULT_ERROR_CODE;
    }

    /**
     * Gets the credential type associated with this exception.
     *
     * @return the credential type, or null if not specified
     */
    public String getCredentialType() {
        return credentialType;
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

