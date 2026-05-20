package com.iqg.enplan.commons.dto;

/**
 * Data Transfer Object (DTO) representing the response received
 * after attempting to create a SQL view.
 * <p>
 * Contains status and message fields to describe the outcome.
 * </p>
 */
public class CreateViewResponse {

    /**
     * Status of the view creation process (e.g., "Ok", "Error").
     */
    private String status;

    /**
     * Descriptive message about the result of the operation.
     */
    private String message;
    /**
     * The name of the view involved in the operation.
     */
    private String viewName;

    /**
     * No-argument constructor.
     * Initializes an empty response object.
     */
    public CreateViewResponse() {
    }

    /**
     * All-arguments constructor.
     *
     * @param status   the status of the view creation process
     * @param message  the message describing the result
     * @param viewName the name of the view
     */
    public CreateViewResponse(String status, String message ,String viewName) {
        this.status = status;
        this.message = message;
        this.viewName = viewName;
    }

    /**
     * Gets the status of the view creation.
     *
     * @return the status string
     */
    public String getStatus() {
        return status;
    }

    /**
     * Sets the status of the view creation.
     *
     * @param status the status string
     */
    public void setStatus(String status) {
        this.status = status;
    }

    /**
     * Gets the result message of the view creation.
     *
     * @return the message string
     */
    public String getMessage() {
        return message;
    }

    /**
     * Sets the result message of the view creation.
     *
     * @param message the message string
     */
    public void setMessage(String message) {
        this.message = message;
    }

    /**
     * Gets the view name.
     *
     * @return the view name
     */
    public String getViewName() {
        return viewName;
    }

    /**
     * Sets the view name.
     *
     * @param viewName the view name
     */
    public void setViewName(String viewName) {
        this.viewName = viewName;
    }
}