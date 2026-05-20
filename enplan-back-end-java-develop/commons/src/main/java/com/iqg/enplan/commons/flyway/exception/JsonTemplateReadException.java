package com.iqg.enplan.commons.flyway.exception;

public class JsonTemplateReadException extends RuntimeException {
    private static final long serialVersionUID = 1L;
    public JsonTemplateReadException(String message, Throwable cause) { super(message, cause); }
    public JsonTemplateReadException(String message) { super(message); }
}
