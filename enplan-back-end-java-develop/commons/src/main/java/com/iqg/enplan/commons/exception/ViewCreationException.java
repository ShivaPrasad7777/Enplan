package com.iqg.enplan.commons.exception;

/**
 * Exception thrown when an error occurs during the creation of a SQL view.
 * <p>
 * This is a runtime exception that signals failures in the process
 * of creating or communicating with the external view creation API.
 * </p>
 */
public class ViewCreationException extends RuntimeException {

    /**
     * Constructs a new {@code ViewCreationException} with the specified detail message.
     *
     * @param message the detail message explaining the reason for the exception
     */
    public ViewCreationException(String message) {
        super(message);
    }

    /**
     * Constructs a new {@code ViewCreationException} with the specified detail message
     * and cause.
     *
     * @param message the detail message explaining the reason for the exception
     * @param cause   the underlying cause of the exception
     */
    public ViewCreationException(String message, Throwable cause) {
        super(message, cause);
    }
}