package com.iqg.enplan.commons.dto;

import java.util.List;
import java.util.Map;

/**
 * A DTO representing the response for a column metadata query.
 * <p>
 * Contains metadata for a table, its columns (as list of key-value pairs),
 * the total number of columns, and a status message.
 */
public class ColumnResponse {

    /**
     * Table name.
     */
    private String tableName;

    /**
     * List of columns as key-value pairs (column attributes).
     */
    private List<Map<String, Object>> columns;

    /**
     * Total number of columns returned.
     */
    private int totalColumns;

    /**
     * Status message (e.g., "SUCCESS", "ERROR").
     */
    private String status;

    public ColumnResponse() {
    }

    public ColumnResponse(String tableName, List<Map<String, Object>> columns, int totalColumns, String status) {
        this.tableName = tableName;
        this.columns = columns;
        this.totalColumns = totalColumns;
        this.status = status;
    }

    public String getTableName() {
        return tableName;
    }

    public void setTableName(String tableName) {
        this.tableName = tableName;
    }

    public List<Map<String, Object>> getColumns() {
        return columns;
    }

    public void setColumns(List<Map<String, Object>> columns) {
        this.columns = columns;
    }

    public int getTotalColumns() {
        return totalColumns;
    }

    public void setTotalColumns(int totalColumns) {
        this.totalColumns = totalColumns;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
