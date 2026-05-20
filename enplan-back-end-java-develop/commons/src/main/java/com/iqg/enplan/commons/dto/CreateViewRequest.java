package com.iqg.enplan.commons.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.Data;

/**
 * DTO representing a request to create a SQL view.
 * <p>
 * This class contains the name of the view to be created and the
 * query definition that determines the structure and content of the view.
 * </p>
 *
 * <p>
 * Fields with {@code null} or empty values are excluded from serialization
 * using {@link JsonInclude.Include#NON_EMPTY}.
 * </p>
 */
@Data
@JsonInclude(JsonInclude.Include.NON_EMPTY)
@SuppressWarnings("java:S1068") // DTO fields used by services/tests and for serialization/back-compat
public class CreateViewRequest {
    // Restored fields (previously removed) because they are part of the
    // public DTO surface and are referenced by existing callers. Suppressed
    // Sonar rule S1068 with justification to avoid breaking API/serialization.
    /**
     * Unique identifier for the view request
     */
    private String id;

    /**
     * Name for display purposes
     */
    private String name;

    /**
     * Description of the view
     */
    private String description;
    /**
     * The name to assign to the SQL view being created.
     */
    @SuppressWarnings("unused")
    private String viewName;

    /**
     * Database ID where the view will be created
     */
    private String databaseId;

    /**
     * The query object that defines the columns, filters, and other SQL components
     * used to construct the view.
     */
    @SuppressWarnings("unused")
    private Query query;
    /**
     * Raw SQL query string if using custom SQL instead of query builder
     */
    private String sqlQuery;

    /**
     * Groups that can access this view
     */
    private String[] groups;

    /**
     * Flag indicating whether this is a custom SQL view
     */
    private boolean isUserSql;
}
