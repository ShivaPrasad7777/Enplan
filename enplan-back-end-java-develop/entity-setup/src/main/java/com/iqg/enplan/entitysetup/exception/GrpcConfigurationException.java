package com.iqg.enplan.entitysetup.exception;

/**
 * Exception thrown when gRPC configuration fails.
 * This exception provides specific error information for gRPC-related configuration issues.
 */
public class GrpcConfigurationException extends RuntimeException {
    
    private static final long serialVersionUID = 1L;
    
    public GrpcConfigurationException(String message) {
        super(message);
    }

    public GrpcConfigurationException(String message, Throwable cause) {
        super(message, cause);
    }
}
