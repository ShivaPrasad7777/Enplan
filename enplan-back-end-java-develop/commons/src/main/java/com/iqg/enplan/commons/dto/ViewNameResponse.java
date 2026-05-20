package com.iqg.enplan.commons.dto;

import java.util.List;

import java.util.Map;

/**
 * DTO representing a response containing a list of views,
 * each view represented as a Map of column names to values,
 * along with total count and status message.
 */
public class ViewNameResponse {

    /**
     * List of views, where each view is a Map with keys as column names (e.g., "view_id", "view_name") and values as data.
     */
    private List<Map<String, Object>> views;

    /**
     * Total number of views returned.
     */
    private int total;

    /**
     * Status message of the response (e.g., "success", "no views found").
     */
    private String status;

    /**
     * Default constructor.
     */
    public ViewNameResponse() {}

    /**
     * Constructs a ViewNameResponse with the given list of views and status.
     * Sets total automatically based on list size.
     *
     * @param views  list of views represented as maps
     * @param status status message
     */
    public ViewNameResponse(List<Map<String, Object>> views, String status) {
        this.views = views;
        this.total = views != null ? views.size() : 0;
        this.status = status;
    }

    // Getters and setters

    public List<Map<String, Object>> getViews() {
        return views;
    }

    public void setViews(List<Map<String, Object>> views) {
        this.views = views;
        this.total = views != null ? views.size() : 0;
    }

    public int getTotal() {
        return total;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}