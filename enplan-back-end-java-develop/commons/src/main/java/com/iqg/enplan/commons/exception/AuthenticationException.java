package com.iqg.enplan.commons.exception;

/**
 * Exception thrown when authentication with the external service fails.
 */
public class AuthenticationException extends RuntimeException {

    public AuthenticationException(String message) {
        super(message);
    }

    public AuthenticationException(String message, Throwable cause) {
        super(message, cause);
    }
}
