package com.iqg.enplan.commons.model;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;

import java.util.List;

/**
 * Request model for creating a data package.
 *
 * This class represents the request body sent to the package creation API.
 * It contains all necessary information to create a package, including
 * the package name, master views to include, and custom fields to add.
 *
 * The class uses Bean Validation annotations to ensure required fields
 * are properly populated before processing.
 */
public class CreatePackageRequest {
    /**
     * The name of the package to be created.
     * This will be used in generating the final table name.
     */
    private String packageName;

    /**
     * List of master view names to include in the package.
     * Must contain at least one view, which must exist in the database.
     */
    @NotEmpty
    private List<String> masterViews;

    /**
     * List of custom fields to add to the package.
     * These fields will be included in the final table in addition to
     * columns from the master views.
     */
    @Valid
    private List<CustomField> customFields;

    /**
     * Gets the name of the package to be created.
     *
     * @return The package name
     */
    public String getPackageName() {
        return packageName;
    }

    /**
     * Sets the name of the package to be created.
     *
     * @param packageName The package name to set
     */
    public void setPackageName(String packageName) {
        this.packageName = packageName;
    }

    /**
     * Gets the list of master view names to include in the package.
     *
     * @return List of master view names
     */
    public List<String> getMasterViews() {
        return masterViews;
    }

    /**
     * Sets the list of master view names to include in the package.
     *
     * @param masterViews List of master view names to set
     */
    public void setMasterViews(List<String> masterViews) {
        this.masterViews = masterViews;
    }

    /**
     * Gets the list of custom fields to add to the package.
     *
     * @return List of custom fields
     */
    public List<CustomField> getCustomFields() {
        return customFields;
    }

    /**
     * Sets the list of custom fields to add to the package.
     *
     * @param customFields List of custom fields to set
     */
    public void setCustomFields(List<CustomField> customFields) {
        this.customFields = customFields;
    }

    /**
     * Inner class representing a custom field to be added to the package.
     *
     * Custom fields allow adding additional columns to the final package table
     * that aren't present in the master views. Each custom field has a name
     * and data type.
     */
    public static class CustomField {
        /**
         * The name of the custom field (will be used as column name).
         * Cannot be blank.
         */
        @NotBlank
        private String fieldName;

        /**
         * The SQL data type of the custom field (e.g., VARCHAR, INTEGER).
         * Cannot be blank.
         */
        @NotBlank
        private String dataType;

        /**
         * Gets the name of the custom field.
         *
         * @return The field name
         */
        public String getFieldName() {
            return fieldName;
        }

        /**
         * Sets the name of the custom field.
         *
         * @param fieldName The field name to set
         */
        public void setFieldName(String fieldName) {
            this.fieldName = fieldName;
        }

        /**
         * Gets the SQL data type of the custom field.
         *
         * @return The SQL data type
         */
        public String getDataType() {
            return dataType;
        }

        /**
         * Sets the SQL data type of the custom field.
         *
         * @param dataType The SQL data type to set
         */
        public void setDataType(String dataType) {
            this.dataType = dataType;
        }
    }
}
