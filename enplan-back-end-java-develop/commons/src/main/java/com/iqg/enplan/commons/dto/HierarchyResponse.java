package com.iqg.enplan.commons.dto;

import java.util.ArrayList;
import java.util.List;

/**
 * Represents a hierarchical response that includes the child master name
 * and a list of parent nodes forming the hierarchy.
 */
public class HierarchyResponse {

    /** Name of the child master. */
    private String childMasterName;

    /** List of parent nodes forming the hierarchy for the given child master. */
    private List<ParentNode> parentHierarchy = new ArrayList<>();

    /**
     * Gets the name of the child master.
     *
     * @return the child master name
     */
    public String getChildMasterName() {
        return childMasterName;
    }

    /**
     * Sets the name of the child master.
     *
     * @param childMasterName the child master name to set
     */
    public void setChildMasterName(String childMasterName) {
        this.childMasterName = childMasterName;
    }

    /**
     * Gets the parent hierarchy list.
     *
     * @return the list of parent nodes
     */
    public List<ParentNode> getParentHierarchy() {
        return parentHierarchy;
    }

    /**
     * Sets the parent hierarchy list.
     *
     * @param parentHierarchy the list of parent nodes to set
     */
    public void setParentHierarchy(List<ParentNode> parentHierarchy) {
        this.parentHierarchy = parentHierarchy;
    }

    /**
     * Represents a parent node in the hierarchy, which may have its own parent hierarchy.
     */
    public static class ParentNode {
        /** Name of the master. */
        private String masterName;

        /** Level of the node in the hierarchy. */
        private int level;

        /** List of parent nodes forming the hierarchy of this node. */
        private List<ParentNode> parentHierarchy = new ArrayList<>();

        /** Default constructor. */
        public ParentNode() {}

        /**
         * Constructor with master name and level.
         *
         * @param masterName the name of the master
         * @param level the level in the hierarchy
         */
        public ParentNode(String masterName, int level) {
            this.masterName = masterName;
            this.level = level;
        }

        /**
         * Gets the master name.
         *
         * @return the master name
         */
        public String getMasterName() {
            return masterName;
        }

        /**
         * Sets the master name.
         *
         * @param masterName the master name to set
         */
        public void setMasterName(String masterName) {
            this.masterName = masterName;
        }

        /**
         * Gets the level in the hierarchy.
         *
         * @return the level
         */
        public int getLevel() {
            return level;
        }

        /**
         * Sets the level in the hierarchy.
         *
         * @param level the level to set
         */
        public void setLevel(int level) {
            this.level = level;
        }

        /**
         * Gets the parent hierarchy list for this node.
         *
         * @return the list of parent nodes
         */
        public List<ParentNode> getParentHierarchy() {
            return parentHierarchy;
        }

        /**
         * Sets the parent hierarchy list for this node.
         *
         * @param parentHierarchy the list of parent nodes to set
         */
        public void setParentHierarchy(List<ParentNode> parentHierarchy) {
            this.parentHierarchy = parentHierarchy;
        }
    }
}