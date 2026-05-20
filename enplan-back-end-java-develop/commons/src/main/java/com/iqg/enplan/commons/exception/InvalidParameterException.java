package com.iqg.enplan.commons.exception;

/**
 * Exception thrown when an invalid parameter is provided during package creation.
 *
 * This exception indicates that a parameter provided to a package creation operation
 * was invalid, missing, or otherwise unsuitable for the requested operation.
 * It extends PackageCreationException with specific error details about the parameter.
 */
public class InvalidParameterException extends PackageCreationException {
    /**
     * Creates a new invalid parameter exception with parameter name and reason.
     *
     * @param parameter The name of the parameter that was invalid
     * @param reason The reason why the parameter was considered invalid
     */
    public InvalidParameterException(String parameter, String reason) {
        super("Invalid parameter '" + parameter + "': " + reason, "INVALID_PARAMETER");
    }

    /**
     * Creates a new invalid parameter exception with a custom message.
     *
     * @param message The complete error message describing the invalid parameter situation
     */
    public InvalidParameterException(String message) {
        super(message, "INVALID_PARAMETER");
    }
}
