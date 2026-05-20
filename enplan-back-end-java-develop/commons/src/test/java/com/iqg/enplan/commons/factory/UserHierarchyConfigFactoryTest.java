package com.iqg.enplan.commons.factory;

import com.iqg.enplan.commons.dto.HierarchyConfig;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Unit tests for UserHierarchyConfigFactory.
 * Tests configuration creation for both reporting and dotted/project manager hierarchies.
 */
class UserHierarchyConfigFactoryTest {

    private UserHierarchyConfigFactory factory;

    @BeforeEach
    void setUp() {
        factory = new UserHierarchyConfigFactory();
    }

    @Test
    @DisplayName("Test createReportingConfig - Success")
    void createReportingConfig_Success() {
        // Act
        HierarchyConfig config = factory.createReportingConfig();

        // Assert
        assertNotNull(config);
        assertEquals("user_management", config.getTableName());
        assertEquals("id", config.getIdColumn());
        assertEquals("reportingmanager", config.getParentColumn());
        assertEquals("firstname", config.getFirstNameColumn());
        assertEquals("lastname", config.getLastNameColumn());
        assertEquals("emailid", config.getIdentifierColumn());
        assertEquals("role", config.getTypeColumn());
        assertNotNull(config.getAdditionalWhereClause());
        assertTrue(config.getAdditionalWhereClause().contains("status = 'Active'"));
    }

    @Test
    @DisplayName("Test createDottedProjectConfig - Success")
    void createDottedProjectConfig_Success() {
        // Act
        HierarchyConfig config = factory.createDottedProjectConfig();

        // Assert
        assertNotNull(config);
        assertEquals("user_management", config.getTableName());
        assertEquals("id", config.getIdColumn());
        assertEquals("dottedorprojectmanager", config.getParentColumn());
        assertEquals("firstname", config.getFirstNameColumn());
        assertEquals("lastname", config.getLastNameColumn());
        assertEquals("emailid", config.getIdentifierColumn());
        assertEquals("role", config.getTypeColumn());
        assertNotNull(config.getAdditionalWhereClause());
        assertTrue(config.getAdditionalWhereClause().contains("status = 'Active'"));
    }

    @Test
    @DisplayName("Test createReportingConfig - Different from Dotted Project Config")
    void createReportingConfig_DifferentFromDottedProject() {
        // Act
        HierarchyConfig reportingConfig = factory.createReportingConfig();
        HierarchyConfig dottedConfig = factory.createDottedProjectConfig();

        // Assert
        assertNotEquals(reportingConfig.getParentColumn(), dottedConfig.getParentColumn());
        assertEquals("reportingmanager", reportingConfig.getParentColumn());
        assertEquals("dottedorprojectmanager", dottedConfig.getParentColumn());
        // Other fields should be the same
        assertEquals(reportingConfig.getTableName(), dottedConfig.getTableName());
        assertEquals(reportingConfig.getIdColumn(), dottedConfig.getIdColumn());
    }
}

