package com.iqg.enplan.commons.model;

/**
 * DTO for inserting a new master (view) between an existing parent and child relationship.
 *
 * <p>This model captures the names of the parent view, the new view to be inserted,
 * and the child view to which the parent was originally connected.</p>
 *
 * Example use case: Replace an existing parent-child relationship
 * (Parent → Child) with (Parent → NewView → Child).
 */
public class InsertNewMaster {

    private String parentViewName;
    private String newViewName;
    private String childViewName;

    /**
     * Default constructor for deserialization or manual property setting.
     */
    public InsertNewMaster() {
    }

    /**
     * All-arguments constructor to create an InsertNewMaster object.
     *
     * @param parentViewName the name of the parent view
     * @param newViewName    the name of the new view to insert
     * @param childViewName  the name of the child view
     */
    public InsertNewMaster(String parentViewName, String newViewName, String childViewName) {
        this.parentViewName = parentViewName;
        this.newViewName = newViewName;
        this.childViewName = childViewName;
    }

    public String getParentViewName() {
        return parentViewName;
    }

    public void setParentViewName(String parentViewName) {
        this.parentViewName = parentViewName;
    }

    public String getNewViewName() {
        return newViewName;
    }

    public void setNewViewName(String newViewName) {
        this.newViewName = newViewName;
    }

    public String getChildViewName() {
        return childViewName;
    }

    public void setChildViewName(String childViewName) {
        this.childViewName = childViewName;
    }
}