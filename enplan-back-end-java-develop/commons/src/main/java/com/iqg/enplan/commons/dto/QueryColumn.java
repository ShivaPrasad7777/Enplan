package com.iqg.enplan.commons.dto;

/**
 * Represents a column definition for the .NET API Query.columns property.
 *
 * This DTO models a database column with its name, data type, and output status.
 * Used when building queries and describing result sets in API interactions.
 */
public class QueryColumn {
    /** Name of the database column */
    private String columnName;

    /** Data type of the column (e.g., VARCHAR, INTEGER) */
    private String dataType;

    /** Flag indicating if this column should be included in query output */
    private boolean output;

    /**
     * Gets the column name.
     * @return The name of the column
     */
    public String getColumnName() { return columnName; }

    /**
     * Sets the column name.
     * @param columnName The name to set
     */
    public void setColumnName(String columnName) { this.columnName = columnName; }

    /**
     * Gets the data type of this column.
     * @return The data type as a string
     */
    public String getDataType() { return dataType; }

    /**
     * Sets the data type of this column.
     * @param dataType The data type to set
     */
    public void setDataType(String dataType) { this.dataType = dataType; }

    /**
     * Checks if this column is included in query output.
     * @return true if the column is included in output, false otherwise
     */
    public boolean isOutput() { return output; }

    /**
     * Sets whether this column should be included in query output.
     * @param output true to include in output, false otherwise
     */
    public void setOutput(boolean output) { this.output = output; }
}
