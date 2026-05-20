package com.iqg.enplan.commons.dto;

/**
 * Represents the response returned after attempting to delete a relationship
 * in a hierarchical structure.
 * <p>
 * This DTO contains details about the success status, the deleted link identifier,
 * and an optional message describing the result of the deletion operation.
 */
public class DeleteRelationShipResponse {

    /**
     * Indicates whether the relationship was successfully deleted.
     */
    private boolean deleted;

    /**
     * The identifier or path of the deleted relationship link.
     */
    private String deletedLink;

    /**
     * A message providing additional context about the deletion result.
     */
    private String message;

    /**
     * Default constructor.
     */
    public DeleteRelationShipResponse() {
    }

    /**
     * Constructs a new {@code DeleteRelationShipResponse} with the specified details.
     *
     * @param deleted     whether the relationship was successfully deleted
     * @param deletedLink the identifier or reference to the deleted link
     * @param message     a message describing the result of the operation
     */
    public DeleteRelationShipResponse(boolean deleted, String deletedLink, String message) {
        this.deleted = deleted;
        this.deletedLink = deletedLink;
        this.message = message;
    }

    /**
     * Returns whether the relationship was successfully deleted.
     *
     * @return {@code true} if deleted, {@code false} otherwise
     */
    public boolean isDeleted() {
        return deleted;
    }

    /**
     * Sets the deletion status of the relationship.
     *
     * @param deleted {@code true} if the relationship was deleted, otherwise {@code false}
     */
    public void setDeleted(boolean deleted) {
        this.deleted = deleted;
    }

    /**
     * Returns the identifier or path of the deleted link.
     *
     * @return the deleted link
     */
    public String getDeletedLink() {
        return deletedLink;
    }

    /**
     * Sets the identifier or path of the deleted link.
     *
     * @param deletedLink the deleted link to set
     */
    public void setDeletedLink(String deletedLink) {
        this.deletedLink = deletedLink;
    }

    /**
     * Returns the message describing the result of the deletion operation.
     *
     * @return the result message
     */
    public String getMessage() {
        return message;
    }

    /**
     * Sets the message describing the result of the deletion operation.
     *
     * @param message the result message to set
     */
    public void setMessage(String message) {
        this.message = message;
    }
}
