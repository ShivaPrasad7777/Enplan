package com.iqg.enplan.commons.exception;

/**
 * Custom exception to indicate errors during retrieval of custom view metadata from the database.
 * Typically thrown when SQL file loading or query execution fails.
 */
public class CustomViewRetrievalException extends RuntimeException {

    /**
     * Constructs a new exception with the specified detail message.
     *
     * @param message the detail message explaining the reason for the exception
     */
    public CustomViewRetrievalException(String message) {
        super(message);
    }

    /**
     * Constructs a new exception with the specified detail message and cause.
     *
     * @param message the detail message explaining the reason for the exception
     * @param cause   the underlying cause of the exception (e.g., database failure)
     */
    public CustomViewRetrievalException(String message, Throwable cause) {
        super(message, cause);
    }
}
