package com.iqg.enplan.commons.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Configuration for building hierarchies from any table.
 * This allows the GenericHierarchyService to work with any table structure.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class HierarchyConfig {
    
    /**
     * Name of the table to query
     */
    @SuppressWarnings("unused")  // Used via Lombok-generated getters in GenericHierarchyService
    private String tableName;
    
    /**
     * Name of the ID column (primary key)
     */
    @SuppressWarnings("unused")  // Used via Lombok-generated getters in GenericHierarchyService
    private String idColumn;
    
    /**
     * Name of the parent column (stores parent identifier - ID, email, or name)
     */
    @SuppressWarnings("unused")  // Used via Lombok-generated getters in GenericHierarchyService
    private String parentColumn;
    
    /**
     * Name of the display name column (or first name column if using firstNameColumn/lastNameColumn)
     */
    @SuppressWarnings("unused")  // Used via Lombok-generated getters in GenericHierarchyService
    private String displayNameColumn;
    
    /**
     * Name of the first name column (optional, if displayNameColumn is not used)
     */
    @SuppressWarnings("unused")  // Used via Lombok-generated getters in GenericHierarchyService
    private String firstNameColumn;
    
    /**
     * Name of the last name column (optional, if displayNameColumn is not used)
     */
    @SuppressWarnings("unused")  // Used via Lombok-generated getters in GenericHierarchyService
    private String lastNameColumn;
    
    /**
     * Name of the identifier column (email, code, etc. - used for parent matching)
     */
    @SuppressWarnings("unused")  // Used via Lombok-generated getters in GenericHierarchyService
    private String identifierColumn;
    
    /**
     * Name of the type column (role, entityType, etc. - optional)
     */
    @SuppressWarnings("unused")  // Used via Lombok-generated getters in GenericHierarchyService
    private String typeColumn;
    
    /**
     * Name of the exclusion column (e.g., "selfreporting", "softdeleted")
     * If provided, records where this column is true will be excluded
     */
    @SuppressWarnings("unused")  // Used via Lombok-generated getters in GenericHierarchyService
    private String exclusionColumn;
    
    /**
     * Value to exclude (default: true for boolean columns)
     */
    @SuppressWarnings("unused")  // Used via Lombok-generated getters in GenericHierarchyService
    private Object exclusionValue;
    
    /**
     * Additional WHERE clause conditions (optional)
     */
    @SuppressWarnings("unused")  // Used via Lombok-generated getters in GenericHierarchyService
    private String additionalWhereClause;
}

