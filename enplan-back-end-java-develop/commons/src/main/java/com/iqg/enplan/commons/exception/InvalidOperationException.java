package com.iqg.enplan.commons.exception;

/**
 * Thrown when an operation is invalid for the current state of a resource.
 */
public class InvalidOperationException extends RuntimeException {
    public InvalidOperationException(String message) {
        super(message);
    }
    public InvalidOperationException(String message, Throwable cause) {
        super(message, cause);
    }
}