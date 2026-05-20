package com.iqg.enplan.commons.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * Represents a standardized error response returned to clients when exceptions occur.
 *
 * This class provides a consistent structure for all API error responses, including
 * HTTP status code, descriptive error message, and an optional error code for
 * categorizing specific error types. It's designed to give clients sufficient
 * information to understand and handle errors appropriately.
 *
 * The class is annotated with Swagger Schema annotations to ensure proper
 * documentation in the API specification.
 */
@Schema(description = "Standard error response format returned on exceptions")
public class ErrorResponse {

    @Schema(description = "HTTP status code", example = "400")
    private int status;

    @Schema(description = "Error message", example = "Invalid input data")
    private String message;

    @Schema(description = "Error code for specific error types", example = "PACKAGE_CREATION_ERROR")
    private String errorCode;

    /**
     * Default constructor for serialization frameworks.
     */
    public ErrorResponse() {
    }

    /**
     * Creates an error response with status code and message.
     *
     * @param status The HTTP status code representing the error
     * @param message A descriptive message explaining the error
     */
    public ErrorResponse(int status, String message) {
        this.status = status;
        this.message = message;
    }

    /**
     * Creates a complete error response with status, message, and error code.
     *
     * @param status The HTTP status code representing the error
     * @param message A descriptive message explaining the error
     * @param errorCode A specific code identifying the error type
     */
    public ErrorResponse(int status, String message, String errorCode) {
        this.status = status;
        this.message = message;
        this.errorCode = errorCode;
    }

    /**
     * Gets the HTTP status code for this error.
     *
     * @return The HTTP status code (e.g., 400, 404, 500)
     */
    public int getStatus() {
        return status;
    }

    /**
     * Sets the HTTP status code for this error.
     *
     * @param status The HTTP status code to set
     */
    public void setStatus(int status) {
        this.status = status;
    }

    /**
     * Gets the error message describing what went wrong.
     *
     * @return The descriptive error message
     */
    public String getMessage() {
        return message;
    }

    /**
     * Sets the error message describing what went wrong.
     *
     * @param message The descriptive error message to set
     */
    public void setMessage(String message) {
        this.message = message;
    }

    /**
     * Gets the error code identifying the specific type of error.
     *
     * @return The error code, or null if not specified
     */
    public String getErrorCode() {
        return errorCode;
    }

    /**
     * Sets the error code identifying the specific type of error.
     *
     * @param errorCode The error code to set
     */
    public void setErrorCode(String errorCode) {
        this.errorCode = errorCode;
    }
}
