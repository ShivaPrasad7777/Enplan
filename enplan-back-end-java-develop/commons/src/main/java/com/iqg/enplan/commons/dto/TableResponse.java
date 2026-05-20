package com.iqg.enplan.commons.dto;

import java.util.List;
import java.util.Map;

/**
 * A DTO representing the response for a table metadata query.
 * <p>
 * Contains a list of table records, the total count of tables,
 * and a status message indicating the result of the operation.
 * <p>
 * Each table record is represented as a map where keys are column names
 * and values are corresponding data.
 */
public class TableResponse {
    /**
     * List of tables, where each table is a map of column names to values.
     */
    private List<Map<String, Object>> tables;
    /**
     * Total number of tables returned.
     */
    private int totalTables;
    /**
     * Status message of the response (e.g., "success", "error").
     */
    private String status;

    public TableResponse() {
    }

    /**
     * Constructs a TableResponse with the given table list, count, and status.
     *
     * @param tables      list of table data
     * @param totalTables total number of tables
     * @param status      response status message
     */
    public TableResponse(List<Map<String, Object>> tables, int totalTables, String status) {
        this.tables = tables;
        this.totalTables = totalTables;
        this.status = status;
    }

    public List<Map<String, Object>> getTables() {
        return tables;
    }

    public void setTables(List<Map<String, Object>> tables) {
        this.tables = tables;
    }

    public int getTotalTables() {
        return totalTables;
    }

    public void setTotalTables(int totalTables) {
        this.totalTables = totalTables;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
