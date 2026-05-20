package com.iqg.enplan.commons.model;

/**
 * Request model for replacing a child master under a specific parent master.
 * <p>
 * Used in scenarios where hierarchical parent-child relationships need to be updated
 * by replacing an existing child view with a new one under the same parent.
 */
public class ReplaceChildRequest {
    private String parentMaster;
    private String oldChildMaster;
    private String newChildMaster;

    /**
     * Default constructor.
     */
    public ReplaceChildRequest() {
    }

    /**
     * Constructor to initialize all fields.
     *
     * @param parentMaster   the parent master view
     * @param oldChildMaster the child master view to be replaced
     * @param newChildMaster the new child master view to be inserted
     */
    public ReplaceChildRequest(String parentMaster, String oldChildMaster, String newChildMaster) {
        this.parentMaster = parentMaster;
        this.oldChildMaster = oldChildMaster;
        this.newChildMaster = newChildMaster;
    }

    /**
     * Gets the parent master.
     *
     * @return parent master
     */
    public String getParentMaster() {
        return parentMaster;
    }

    /**
     * Sets the parent master.
     *
     * @param parentMaster the parent master to set
     */
    public void setParentMaster(String parentMaster) {
        this.parentMaster = parentMaster;
    }

    /**
     * Gets the old child master.
     *
     * @return old child master
     */
    public String getOldChildMaster() {
        return oldChildMaster;
    }

    /**
     * Sets the old child master.
     *
     * @param oldChildMaster the old child master to set
     */
    public void setOldChildMaster(String oldChildMaster) {
        this.oldChildMaster = oldChildMaster;
    }

    /**
     * Gets the new child master.
     *
     * @return new child master
     */
    public String getNewChildMaster() {
        return newChildMaster;
    }

    /**
     * Sets the new child master.
     *
     * @param newChildMaster the new child master to set
     */
    public void setNewChildMaster(String newChildMaster) {
        this.newChildMaster = newChildMaster;
    }
}