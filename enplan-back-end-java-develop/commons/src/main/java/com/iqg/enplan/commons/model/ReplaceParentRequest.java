package com.iqg.enplan.commons.model;

/**
 * Represents a request to replace an existing parent master with a new parent master
 * in the hierarchical relationship for a specified child master.
 */
public class ReplaceParentRequest {

    /**
     * The old parent master view name.
     */
    private String oldParentMaster;

    /**
     * The new parent master view name.
     */
    private String newParentMaster;

    /**
     * The child master view name.
     */
    private String childMaster;

    public String getOldParentMaster() {
        return oldParentMaster;
    }

    public void setOldParentMaster(String oldParentMaster) {
        this.oldParentMaster = oldParentMaster;
    }

    public String getNewParentMaster() {
        return newParentMaster;
    }

    public void setNewParentMaster(String newParentMaster) {
        this.newParentMaster = newParentMaster;
    }

    public String getChildMaster() {
        return childMaster;
    }

    public void setChildMaster(String childMaster) {
        this.childMaster = childMaster;
    }
}