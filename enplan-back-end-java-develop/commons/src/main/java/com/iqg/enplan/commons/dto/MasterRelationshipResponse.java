package com.iqg.enplan.commons.dto;

/**
 * Data Transfer Object (DTO) representing a response for master relationship operations.
 * <p>
 * Contains a status code and a descriptive message indicating the result of an operation.
 * </p>
 */
public class MasterRelationshipResponse {

    /** Numeric status code representing the outcome of the operation (e.g., HTTP status codes or custom codes). */
    private int status;

    /** Human-readable message describing the status or result of the operation. */
    private String message;

    /**
     * Default no-argument constructor.
     * Initializes an empty response object.
     */
    public MasterRelationshipResponse() {}

    /**
     * Constructs a new {@code MasterRelationshipResponse} with the specified status and message.
     *
     * @param status  numeric status code representing the operation result
     * @param message descriptive message about the operation result
     */
    public MasterRelationshipResponse(int status, String message) {
        this.status = status;
        this.message = message;
    }

    /**
     * Returns the numeric status code of this response.
     *
     * @return the status code
     */
    public int getStatus() {
        return status;
    }

    /**
     * Sets the numeric status code of this response.
     *
     * @param status the status code to set
     */
    public void setStatus(int status) {
        this.status = status;
    }

    /**
     * Returns the descriptive message of this response.
     *
     * @return the descriptive message
     */
    public String getMessage() {
        return message;
    }

    /**
     * Sets the descriptive message of this response.
     *
     * @param message the message to set
     */
    public void setMessage(String message) {
        this.message = message;
    }
}