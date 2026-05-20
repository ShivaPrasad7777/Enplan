package com.iqg.enplan.settings.configuration.exception;

/**
 * Custom exception for OTP-related errors with detailed error messages
 */
public class OtpException extends RuntimeException {
    
    private final String errorCode;
    
    public OtpException(String message) {
        super(message);
        this.errorCode = "OTP_ERROR";
    }
    
    public OtpException(String message, String errorCode) {
        super(message);
        this.errorCode = errorCode;
    }
    
    public OtpException(String message, Throwable cause) {
        super(message, cause);
        this.errorCode = "OTP_ERROR";
    }
    
    public OtpException(String message, String errorCode, Throwable cause) {
        super(message, cause);
        this.errorCode = errorCode;
    }
    
    public String getErrorCode() {
        return errorCode;
    }
}

