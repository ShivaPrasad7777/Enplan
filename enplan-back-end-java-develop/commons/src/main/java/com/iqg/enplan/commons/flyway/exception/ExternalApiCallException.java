package com.iqg.enplan.commons.flyway.exception;

public class ExternalApiCallException extends RuntimeException {
    private static final long serialVersionUID = 1L;
    public ExternalApiCallException(String message) { super(message); }
    public ExternalApiCallException(String message, Throwable cause) { super(message, cause); }
}
