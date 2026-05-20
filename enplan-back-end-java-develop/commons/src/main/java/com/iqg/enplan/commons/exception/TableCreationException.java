package com.iqg.enplan.commons.exception;

/**
 * Custom unchecked exception thrown when table creation fails during application startup.
 * <p>
 * Typically used to signal critical issues while executing SQL scripts
 * that are intended to create required database tables.
 * </p>
 */
public class TableCreationException extends RuntimeException {

    /**
     * Constructs a new {@code TableCreationException} with the specified detail message.
     *
     * @param message the detail message explaining the reason for the failure
     */
    public TableCreationException(String message) {
        super(message);
    }

    /**
     * Constructs a new {@code TableCreationException} with the specified detail message and cause.
     *
     * @param message the detail message explaining the reason for the failure
     * @param cause   the underlying cause of the failure (can be {@code null})
     */
    public TableCreationException(String message, Throwable cause) {
        super(message, cause);
    }
}
