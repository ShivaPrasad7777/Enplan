package com.iqg.enplan.commons.flyway.exception;

public class RetryInterruptedException extends RuntimeException {
    private static final long serialVersionUID = 1L;
    public RetryInterruptedException(String message, Throwable cause) { super(message, cause); }
    public RetryInterruptedException(String message) { super(message); }
}
