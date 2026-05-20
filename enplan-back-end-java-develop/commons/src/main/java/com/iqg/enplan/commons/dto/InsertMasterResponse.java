package com.iqg.enplan.commons.dto;

/**
 * DTO representing the response after attempting to insert a new master view
 * between an existing parent and child in a hierarchical relationship.
 */
public class InsertMasterResponse {

    /**
     * Indicates whether the insertion was successful.
     */
    private boolean inserted;

    /**
     * Provides additional information or error message about the insertion result.
     */
    private String message;

    /**
     * Default no-argument constructor.
     */
    public InsertMasterResponse() {
    }

    /**
     * Constructs a response with the specified insertion status and message.
     *
     * @param inserted whether the insertion was successful
     * @param message  description of the result
     */
    public InsertMasterResponse(boolean inserted, String message) {
        this.inserted = inserted;
        this.message = message;
    }

    /**
     * Returns the insertion success status.
     *
     * @return true if inserted successfully, false otherwise
     */
    public boolean isInserted() {
        return inserted;
    }

    /**
     * Sets the insertion success status.
     *
     * @param inserted true if insertion was successful, false otherwise
     */
    public void setInserted(boolean inserted) {
        this.inserted = inserted;
    }

    /**
     * Returns the descriptive message about the insertion result.
     *
     * @return the result message
     */
    public String getMessage() {
        return message;
    }

    /**
     * Sets the descriptive message about the insertion result.
     *
     * @param message the result message
     */
    public void setMessage(String message) {
        this.message = message;
    }
}