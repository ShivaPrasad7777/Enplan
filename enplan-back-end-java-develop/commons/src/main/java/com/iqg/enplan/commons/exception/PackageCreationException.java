package com.iqg.enplan.commons.exception;

/**
 * Base exception for all errors that occur during package creation.
 *
 * This exception serves as the parent class for more specific exceptions
 * in the package creation process. It extends RuntimeException to avoid
 * forcing callers to handle it explicitly while providing an error code
 * mechanism for categorizing different types of failures.
 */
public class PackageCreationException extends RuntimeException {
    /**
     * Code that identifies the specific type of error that occurred.
     * Useful for client-side error handling and categorization.
     */
    private final String errorCode;

    /**
     * Creates a new package creation exception with the specified error message.
     * Uses the default error code "PACKAGE_CREATION_ERROR".
     *
     * @param message The error message explaining what went wrong
     */
    public PackageCreationException(String message) {
        super(message);
        this.errorCode = "PACKAGE_CREATION_ERROR";
    }

    /**
     * Creates a new package creation exception with the specified error message and cause.
     * Uses the default error code "PACKAGE_CREATION_ERROR".
     *
     * @param message The error message explaining what went wrong
     * @param cause The underlying exception that caused this failure
     */
    public PackageCreationException(String message, Throwable cause) {
        super(message, cause);
        this.errorCode = "PACKAGE_CREATION_ERROR";
    }

    /**
     * Creates a new package creation exception with the specified error message and code.
     *
     * @param message The error message explaining what went wrong
     * @param errorCode The specific error code for this exception
     */
    public PackageCreationException(String message, String errorCode) {
        super(message);
        this.errorCode = errorCode;
    }

    /**
     * Creates a new package creation exception with the specified message, code, and cause.
     *
     * @param message The error message explaining what went wrong
     * @param errorCode The specific error code for this exception
     * @param cause The underlying exception that caused this failure
     */
    public PackageCreationException(String message, String errorCode, Throwable cause) {
        super(message, cause);
        this.errorCode = errorCode;
    }

    /**
     * Gets the error code associated with this exception.
     *
     * @return The error code string identifying the exception type
     */
    public String getErrorCode() {
        return errorCode;
    }
}
