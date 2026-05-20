package com.iqg.enplan.commons.exception;

/**
 * Exception thrown when an SQL file fails to load from resources.
 */
public class SqlFileLoadingException extends RuntimeException {

    /**
     * Constructs a new exception with the specified detail message and cause.
     * 
     * @param message the detail message
     * @param cause the cause
     */
    public SqlFileLoadingException(String message, Throwable cause) {
        super(message, cause);
    }
    
    /**
     * Constructs a new exception with the specified detail message.
     * 
     * @param message the detail message
     */
    public SqlFileLoadingException(String message) {
        super(message);
    }
}
