package com.iqg.enplan.commons.factory;

import com.iqg.enplan.commons.dto.HierarchyConfig;
import org.springframework.stereotype.Component;

/**
 * Factory for creating User Hierarchy configurations.
 * Follows Factory pattern and Single Responsibility Principle.
 * Centralizes configuration creation to avoid duplication.
 */
@Component
public class UserHierarchyConfigFactory {
    
    private static final String TABLE_NAME = "user_management";
    private static final String ID_COLUMN = "id";
    private static final String FIRST_NAME_COLUMN = "firstname";
    private static final String LAST_NAME_COLUMN = "lastname";
    private static final String IDENTIFIER_COLUMN = "emailid";
    private static final String TYPE_COLUMN = "role";
    private static final String ACTIVE_STATUS_FILTER = "status = 'Active'";
    
    /**
     * Creates configuration for reporting manager hierarchy.
     * 
     * @return HierarchyConfig for reporting manager relationships
     */
    public HierarchyConfig createReportingConfig() {
        return HierarchyConfig.builder()
                .tableName(TABLE_NAME)
                .idColumn(ID_COLUMN)
                .parentColumn("reportingmanager")
                .firstNameColumn(FIRST_NAME_COLUMN)
                .lastNameColumn(LAST_NAME_COLUMN)
                .identifierColumn(IDENTIFIER_COLUMN)
                .typeColumn(TYPE_COLUMN)
                .additionalWhereClause(ACTIVE_STATUS_FILTER)
                .build();
    }
    
    /**
     * Creates configuration for dotted/project manager hierarchy.
     * 
     * @return HierarchyConfig for dotted/project manager relationships
     */
    public HierarchyConfig createDottedProjectConfig() {
        return HierarchyConfig.builder()
                .tableName(TABLE_NAME)
                .idColumn(ID_COLUMN)
                .parentColumn("dottedorprojectmanager")
                .firstNameColumn(FIRST_NAME_COLUMN)
                .lastNameColumn(LAST_NAME_COLUMN)
                .identifierColumn(IDENTIFIER_COLUMN)
                .typeColumn(TYPE_COLUMN)
                .additionalWhereClause(ACTIVE_STATUS_FILTER)
                .build();
    }
}

