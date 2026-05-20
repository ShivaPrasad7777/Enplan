package com.iqg.enplan.commons.dto;

/**
 * Response DTO for replacing a child master under a specific parent master.
 * <p>
 * This model is used to return the status and details of a replace-child operation
 * in a parent-child master hierarchy.
 */
public class ReplaceRelationResponse {
    private boolean replaced;
    private String message;
    private String oldRelation;
    private String newRelation;

    /**
     * Default constructor.
     */
    public ReplaceRelationResponse() {
    }

    /**
     * Constructor to initialize all fields.
     *
     * @param replaced    indicates whether the child replacement was successful
     * @param message     the message describing the result of the operation
     * @param oldRelation string representation of the old parent-child relationship
     * @param newRelation string representation of the new parent-child relationship
     */
    public ReplaceRelationResponse(boolean replaced, String message, String oldRelation, String newRelation) {
        this.replaced = replaced;
        this.message = message;
        this.oldRelation = oldRelation;
        this.newRelation = newRelation;
    }

    /**
     * Indicates whether the replacement was successful.
     *
     * @return true if replaced, false otherwise
     */
    public boolean isReplaced() {
        return replaced;
    }

    /**
     * Sets the replaced flag.
     *
     * @param replaced true if replacement was successful
     */
    public void setReplaced(boolean replaced) {
        this.replaced = replaced;
    }

    /**
     * Gets the message associated with the response.
     *
     * @return the response message
     */
    public String getMessage() {
        return message;
    }

    /**
     * Sets the message associated with the response.
     *
     * @param message the response message
     */
    public void setMessage(String message) {
        this.message = message;
    }

    /**
     * Gets the string representation of the old relationship.
     *
     * @return old relationship string
     */
    public String getOldRelation() {
        return oldRelation;
    }

    /**
     * Sets the old relationship string.
     *
     * @param oldRelation the old relationship to set
     */
    public void setOldRelation(String oldRelation) {
        this.oldRelation = oldRelation;
    }

    /**
     * Gets the string representation of the new relationship.
     *
     * @return new relationship string
     */
    public String getNewRelation() {
        return newRelation;
    }

    /**
     * Sets the new relationship string.
     *
     * @param newRelation the new relationship to set
     */
    public void setNewRelation(String newRelation) {
        this.newRelation = newRelation;
    }
}
