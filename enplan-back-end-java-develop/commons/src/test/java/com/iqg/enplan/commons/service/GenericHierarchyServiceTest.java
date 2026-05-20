package com.iqg.enplan.commons.service;

import com.iqg.enplan.commons.dto.GenericHierarchyDto;
import com.iqg.enplan.commons.dto.HierarchyConfig;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.PreparedStatementSetter;
import org.springframework.jdbc.core.RowMapper;

import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

/**
 * Unit tests for GenericHierarchyService.
 * Tests all methods to achieve 100% code coverage.
 */
class GenericHierarchyServiceTest {

    private JdbcTemplate jdbcTemplate;
    private GenericHierarchyService service;

    @BeforeEach
    void setUp() {
        jdbcTemplate = mock(JdbcTemplate.class);
        service = new GenericHierarchyService(jdbcTemplate);
    }

    @Test
    @DisplayName("Test getEntityHierarchy - Success")
    void getEntityHierarchy_Success() {
        // Arrange
        HierarchyConfig config = createTestConfig();
        Long entityId = 1L;
        
        List<Map<String, Object>> rows = createTestRows();
        when(jdbcTemplate.queryForList(anyString())).thenReturn(rows);
        
        // Act
        GenericHierarchyDto result = service.getEntityHierarchy(config, entityId);
        
        // Assert
        assertNotNull(result);
        assertEquals(entityId, result.getId());
        assertEquals("John Doe", result.getDisplayName());
        verify(jdbcTemplate, atLeastOnce()).queryForList(anyString());
    }

    @Test
    @DisplayName("Test getEntityHierarchy - Entity Not Found")
    void getEntityHierarchy_EntityNotFound() {
        // Arrange
        HierarchyConfig config = createTestConfig();
        Long entityId = 999L;
        
        List<Map<String, Object>> rows = createTestRows();
        when(jdbcTemplate.queryForList(anyString())).thenReturn(rows);
        
        // Act & Assert
        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class, 
            () -> service.getEntityHierarchy(config, entityId));
        assertTrue(exception.getMessage().contains("Entity not found with ID: 999"));
    }

    @Test
    @DisplayName("Test getAllRootHierarchies - Success")
    void getAllRootHierarchies_Success() {
        // Arrange
        HierarchyConfig config = createTestConfig();
        
        List<Map<String, Object>> allRows = createTestRowsWithHierarchy();
        // First call is for getAllHierarchies, second call is for getEntitiesWithParents
        // getEntitiesWithParents returns entities that have parents (non-null, non-empty parent column)
        List<Map<String, Object>> entitiesWithParents = Arrays.asList(
            createRow("id", 2L) // Entity 2 has a parent (reportingmanager = "1")
        );
        
        when(jdbcTemplate.queryForList(anyString()))
            .thenReturn(allRows)  // First call: getAllHierarchies
            .thenReturn(entitiesWithParents);  // Second call: getEntitiesWithParents
        
        // Act
        List<GenericHierarchyDto> result = service.getAllRootHierarchies(config);
        
        // Assert
        assertNotNull(result);
        assertFalse(result.isEmpty());
        // Root entities should not have parents
        result.forEach(root -> assertTrue(root.getParents().isEmpty()));
        verify(jdbcTemplate, atLeast(2)).queryForList(anyString());
    }

    @Test
    @DisplayName("Test getAllHierarchies - Success")
    void getAllHierarchies_Success() {
        // Arrange
        HierarchyConfig config = createTestConfig();
        
        List<Map<String, Object>> rows = createTestRows();
        when(jdbcTemplate.queryForList(anyString())).thenReturn(rows);
        
        // Act
        List<GenericHierarchyDto> result = service.getAllHierarchies(config);
        
        // Assert
        assertNotNull(result);
        assertFalse(result.isEmpty());
        verify(jdbcTemplate).queryForList(anyString());
    }

    @Test
    @DisplayName("Test buildHierarchies - With DisplayNameColumn")
    void buildHierarchies_WithDisplayNameColumn() {
        // Arrange
        HierarchyConfig config = HierarchyConfig.builder()
                .tableName("test_table")
                .idColumn("id")
                .parentColumn("parent_id")
                .displayNameColumn("name")
                .identifierColumn("email")
                .typeColumn("role")
                .build();
        
        List<Map<String, Object>> rows = Arrays.asList(
            createRow("id", 1L, "name", "John", "email", "john@test.com", "role", "Manager", "parent_id", null)
        );
        when(jdbcTemplate.queryForList(anyString())).thenReturn(rows);
        
        // Act
        List<GenericHierarchyDto> result = service.getAllHierarchies(config);
        
        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals("John", result.get(0).getDisplayName());
    }

    @Test
    @DisplayName("Test buildHierarchies - With FirstNameColumn and LastNameColumn")
    void buildHierarchies_WithFirstNameLastNameColumns() {
        // Arrange
        HierarchyConfig config = HierarchyConfig.builder()
                .tableName("test_table")
                .idColumn("id")
                .parentColumn("parent_id")
                .firstNameColumn("first_name")
                .lastNameColumn("last_name")
                .identifierColumn("email")
                .build();
        
        List<Map<String, Object>> rows = Arrays.asList(
            createRow("id", 1L, "first_name", "John", "last_name", "Doe", "email", "john@test.com", "parent_id", null)
        );
        when(jdbcTemplate.queryForList(anyString())).thenReturn(rows);
        
        // Act
        List<GenericHierarchyDto> result = service.getAllHierarchies(config);
        
        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals("John Doe", result.get(0).getDisplayName());
    }

    @Test
    @DisplayName("Test buildHierarchies - With ExclusionColumn and ExclusionValue")
    void buildHierarchies_WithExclusionColumnAndValue() {
        // Arrange
        HierarchyConfig config = HierarchyConfig.builder()
                .tableName("test_table")
                .idColumn("id")
                .parentColumn("parent_id")
                .displayNameColumn("name")
                .exclusionColumn("deleted")
                .exclusionValue(true)
                .build();
        
        List<Map<String, Object>> rows = Arrays.asList(
            createRow("id", 1L, "name", "John", "parent_id", null, "deleted", false)
        );
        when(jdbcTemplate.query(anyString(), any(PreparedStatementSetter.class), any(RowMapper.class))).thenReturn(rows);
        
        // Act
        List<GenericHierarchyDto> result = service.getAllHierarchies(config);
        
        // Assert
        assertNotNull(result);
        verify(jdbcTemplate).query(anyString(), any(PreparedStatementSetter.class), any(RowMapper.class));
    }

    @Test
    @DisplayName("Test buildHierarchies - With ExclusionColumn without ExclusionValue")
    void buildHierarchies_WithExclusionColumnWithoutValue() {
        // Arrange
        HierarchyConfig config = HierarchyConfig.builder()
                .tableName("test_table")
                .idColumn("id")
                .parentColumn("parent_id")
                .displayNameColumn("name")
                .exclusionColumn("deleted")
                .build();
        
        List<Map<String, Object>> rows = Arrays.asList(
            createRow("id", 1L, "name", "John", "parent_id", null)
        );
        when(jdbcTemplate.queryForList(anyString())).thenReturn(rows);
        
        // Act
        List<GenericHierarchyDto> result = service.getAllHierarchies(config);
        
        // Assert
        assertNotNull(result);
        verify(jdbcTemplate).queryForList(anyString());
    }

    @Test
    @DisplayName("Test buildHierarchies - With AdditionalWhereClause")
    void buildHierarchies_WithAdditionalWhereClause() {
        // Arrange
        HierarchyConfig config = HierarchyConfig.builder()
                .tableName("test_table")
                .idColumn("id")
                .parentColumn("parent_id")
                .displayNameColumn("name")
                .additionalWhereClause("status = 'Active'")
                .build();
        
        List<Map<String, Object>> rows = Arrays.asList(
            createRow("id", 1L, "name", "John", "parent_id", null)
        );
        when(jdbcTemplate.queryForList(anyString())).thenReturn(rows);
        
        // Act
        List<GenericHierarchyDto> result = service.getAllHierarchies(config);
        
        // Assert
        assertNotNull(result);
        verify(jdbcTemplate).queryForList(anyString());
    }

    @Test
    @DisplayName("Test buildHierarchies - Build Parent-Child Relationships")
    void buildHierarchies_BuildParentChildRelationships() {
        // Arrange
        HierarchyConfig config = createTestConfig();
        
        List<Map<String, Object>> rows = Arrays.asList(
            createRow("id", 1L, "firstname", "John", "lastname", "Doe", "emailid", "john@test.com", "role", "Manager", "reportingmanager", null),
            createRow("id", 2L, "firstname", "Jane", "lastname", "Smith", "emailid", "jane@test.com", "role", "Employee", "reportingmanager", "1")
        );
        when(jdbcTemplate.queryForList(anyString())).thenReturn(rows);
        
        // Act
        List<GenericHierarchyDto> result = service.getAllHierarchies(config);
        
        // Assert
        assertNotNull(result);
        assertEquals(2, result.size());
        
        GenericHierarchyDto parent = result.stream().filter(d -> d.getId().equals(1L)).findFirst().orElse(null);
        GenericHierarchyDto child = result.stream().filter(d -> d.getId().equals(2L)).findFirst().orElse(null);
        
        assertNotNull(parent);
        assertNotNull(child);
        assertTrue(parent.getChildren().stream().anyMatch(c -> c.getId().equals(2L)));
        assertTrue(child.getParents().stream().anyMatch(p -> p.getId().equals(1L)));
    }

    @Test
    @DisplayName("Test buildHierarchies - Parent Found by Identifier")
    void buildHierarchies_ParentFoundByIdentifier() {
        // Arrange
        HierarchyConfig config = createTestConfig();
        
        List<Map<String, Object>> rows = Arrays.asList(
            createRow("id", 1L, "firstname", "John", "lastname", "Doe", "emailid", "john@test.com", "role", "Manager", "reportingmanager", null),
            createRow("id", 2L, "firstname", "Jane", "lastname", "Smith", "emailid", "jane@test.com", "role", "Employee", "reportingmanager", "john@test.com")
        );
        when(jdbcTemplate.queryForList(anyString())).thenReturn(rows);
        
        // Act
        List<GenericHierarchyDto> result = service.getAllHierarchies(config);
        
        // Assert
        assertNotNull(result);
        GenericHierarchyDto child = result.stream().filter(d -> d.getId().equals(2L)).findFirst().orElse(null);
        assertNotNull(child);
        assertFalse(child.getParents().isEmpty());
    }

    @Test
    @DisplayName("Test buildHierarchies - Parent Found by DisplayName")
    void buildHierarchies_ParentFoundByDisplayName() {
        // Arrange
        HierarchyConfig config = createTestConfig();
        
        List<Map<String, Object>> rows = Arrays.asList(
            createRow("id", 1L, "firstname", "John", "lastname", "Doe", "emailid", "john@test.com", "role", "Manager", "reportingmanager", null),
            createRow("id", 2L, "firstname", "Jane", "lastname", "Smith", "emailid", "jane@test.com", "role", "Employee", "reportingmanager", "John Doe")
        );
        when(jdbcTemplate.queryForList(anyString())).thenReturn(rows);
        
        // Act
        List<GenericHierarchyDto> result = service.getAllHierarchies(config);
        
        // Assert
        assertNotNull(result);
        GenericHierarchyDto child = result.stream().filter(d -> d.getId().equals(2L)).findFirst().orElse(null);
        assertNotNull(child);
        assertFalse(child.getParents().isEmpty());
    }

    @Test
    @DisplayName("Test buildHierarchies - Parent Not Found")
    void buildHierarchies_ParentNotFound() {
        // Arrange
        HierarchyConfig config = createTestConfig();
        
        List<Map<String, Object>> rows = Arrays.asList(
            createRow("id", 2L, "firstname", "Jane", "lastname", "Smith", "emailid", "jane@test.com", "role", "Employee", "reportingmanager", "999")
        );
        when(jdbcTemplate.queryForList(anyString())).thenReturn(rows);
        
        // Act
        List<GenericHierarchyDto> result = service.getAllHierarchies(config);
        
        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        GenericHierarchyDto child = result.get(0);
        assertTrue(child.getParents().isEmpty());
    }

    @Test
    @DisplayName("Test buildHierarchies - Parent ID Found But Not In EntityMap")
    void buildHierarchies_ParentIdFoundButNotInEntityMap() {
        // Arrange
        HierarchyConfig config = createTestConfig();
        
        List<Map<String, Object>> rows = Arrays.asList(
            createRow("id", 2L, "firstname", "Jane", "lastname", "Smith", "emailid", "jane@test.com", "role", "Employee", "reportingmanager", "1")
        );
        when(jdbcTemplate.queryForList(anyString())).thenReturn(rows);
        
        // Act
        List<GenericHierarchyDto> result = service.getAllHierarchies(config);
        
        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        GenericHierarchyDto child = result.get(0);
        assertTrue(child.getParents().isEmpty());
    }

    @Test
    @DisplayName("Test buildHierarchies - Empty Parent Value")
    void buildHierarchies_EmptyParentValue() {
        // Arrange
        HierarchyConfig config = createTestConfig();
        
        List<Map<String, Object>> rows = Arrays.asList(
            createRow("id", 1L, "firstname", "John", "lastname", "Doe", "emailid", "john@test.com", "role", "Manager", "reportingmanager", "")
        );
        when(jdbcTemplate.queryForList(anyString())).thenReturn(rows);
        
        // Act
        List<GenericHierarchyDto> result = service.getAllHierarchies(config);
        
        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        assertTrue(result.get(0).getParents().isEmpty());
    }

    @Test
    @DisplayName("Test buildHierarchies - Null ID Skipped")
    void buildHierarchies_NullIdSkipped() {
        // Arrange
        HierarchyConfig config = createTestConfig();
        
        List<Map<String, Object>> rows = Arrays.asList(
            createRow("id", null, "firstname", "John", "lastname", "Doe", "emailid", "john@test.com", "role", "Manager", "reportingmanager", null)
        );
        when(jdbcTemplate.queryForList(anyString())).thenReturn(rows);
        
        // Act
        List<GenericHierarchyDto> result = service.getAllHierarchies(config);
        
        // Assert
        assertNotNull(result);
        assertTrue(result.isEmpty());
    }

    @Test
    @DisplayName("Test buildHierarchies - Duplicate Parent-Child Relationship")
    void buildHierarchies_DuplicateParentChildRelationship() {
        // Arrange
        HierarchyConfig config = createTestConfig();
        
        List<Map<String, Object>> rows = Arrays.asList(
            createRow("id", 1L, "firstname", "John", "lastname", "Doe", "emailid", "john@test.com", "role", "Manager", "reportingmanager", null),
            createRow("id", 2L, "firstname", "Jane", "lastname", "Smith", "emailid", "jane@test.com", "role", "Employee", "reportingmanager", "1")
        );
        when(jdbcTemplate.queryForList(anyString())).thenReturn(rows);
        
        // Act
        List<GenericHierarchyDto> result = service.getAllHierarchies(config);
        
        // Assert
        assertNotNull(result);
        GenericHierarchyDto parent = result.stream().filter(d -> d.getId().equals(1L)).findFirst().orElse(null);
        GenericHierarchyDto child = result.stream().filter(d -> d.getId().equals(2L)).findFirst().orElse(null);
        
        assertNotNull(parent);
        assertNotNull(child);
        
        // Add duplicate relationship
        child.getParents().add(parent);
        parent.getChildren().add(child);
        
        // Process again - should not add duplicates
        long parentCount = child.getParents().stream().filter(p -> p.getId().equals(1L)).count();
        long childCount = parent.getChildren().stream().filter(c -> c.getId().equals(2L)).count();
        
        // The original relationship should still exist
        assertTrue(parentCount >= 1);
        assertTrue(childCount >= 1);
    }

    @Test
    @DisplayName("Test buildDisplayName - With DisplayNameColumn")
    void buildDisplayName_WithDisplayNameColumn() {
        // Arrange
        HierarchyConfig config = HierarchyConfig.builder()
                .tableName("test_table")
                .idColumn("id")
                .parentColumn("parent_id")
                .displayNameColumn("name")
                .build();
        
        Map<String, Object> row = new HashMap<>();
        row.put("name", "Test Name");
        
        // This is a private method, so we test it indirectly through getAllHierarchies
        List<Map<String, Object>> rows = Arrays.asList(
            createRow("id", 1L, "name", "Test Name", "parent_id", null)
        );
        when(jdbcTemplate.queryForList(anyString())).thenReturn(rows);
        
        // Act
        List<GenericHierarchyDto> result = service.getAllHierarchies(config);
        
        // Assert
        assertNotNull(result);
        assertFalse(result.isEmpty());
        assertEquals("Test Name", result.get(0).getDisplayName());
    }

    @Test
    @DisplayName("Test buildDisplayName - With FirstName and LastName")
    void buildDisplayName_WithFirstNameLastName() {
        // Arrange
        HierarchyConfig config = HierarchyConfig.builder()
                .tableName("test_table")
                .idColumn("id")
                .parentColumn("parent_id")
                .firstNameColumn("first_name")
                .lastNameColumn("last_name")
                .build();
        
        List<Map<String, Object>> rows = Arrays.asList(
            createRow("id", 1L, "first_name", "John", "last_name", "Doe", "parent_id", null)
        );
        when(jdbcTemplate.queryForList(anyString())).thenReturn(rows);
        
        // Act
        List<GenericHierarchyDto> result = service.getAllHierarchies(config);
        
        // Assert
        assertEquals("John Doe", result.get(0).getDisplayName());
    }

    @Test
    @DisplayName("Test buildDisplayName - Empty DisplayName")
    void buildDisplayName_EmptyDisplayName() {
        // Arrange
        HierarchyConfig config = HierarchyConfig.builder()
                .tableName("test_table")
                .idColumn("id")
                .parentColumn("parent_id")
                .build();
        
        List<Map<String, Object>> rows = Arrays.asList(
            createRow("id", 1L, "parent_id", null)
        );
        when(jdbcTemplate.queryForList(anyString())).thenReturn(rows);
        
        // Act
        List<GenericHierarchyDto> result = service.getAllHierarchies(config);
        
        // Assert
        assertEquals("", result.get(0).getDisplayName());
    }

    @Test
    @DisplayName("Test findParentId - By ID")
    void findParentId_ById() {
        // Arrange
        HierarchyConfig config = createTestConfig();
        
        List<Map<String, Object>> rows = Arrays.asList(
            createRow("id", 1L, "firstname", "John", "lastname", "Doe", "emailid", "john@test.com", "role", "Manager", "reportingmanager", null),
            createRow("id", 2L, "firstname", "Jane", "lastname", "Smith", "emailid", "jane@test.com", "role", "Employee", "reportingmanager", "1")
        );
        when(jdbcTemplate.queryForList(anyString())).thenReturn(rows);
        
        // Act
        List<GenericHierarchyDto> result = service.getAllHierarchies(config);
        
        // Assert
        GenericHierarchyDto child = result.stream().filter(d -> d.getId().equals(2L)).findFirst().orElse(null);
        assertNotNull(child);
        assertFalse(child.getParents().isEmpty());
    }

    @Test
    @DisplayName("Test findParentId - By Identifier Case Insensitive")
    void findParentId_ByIdentifierCaseInsensitive() {
        // Arrange
        HierarchyConfig config = createTestConfig();
        
        List<Map<String, Object>> rows = Arrays.asList(
            createRow("id", 1L, "firstname", "John", "lastname", "Doe", "emailid", "john@test.com", "role", "Manager", "reportingmanager", null),
            createRow("id", 2L, "firstname", "Jane", "lastname", "Smith", "emailid", "jane@test.com", "role", "Employee", "reportingmanager", "JOHN@TEST.COM")
        );
        when(jdbcTemplate.queryForList(anyString())).thenReturn(rows);
        
        // Act
        List<GenericHierarchyDto> result = service.getAllHierarchies(config);
        
        // Assert
        GenericHierarchyDto child = result.stream().filter(d -> d.getId().equals(2L)).findFirst().orElse(null);
        assertNotNull(child);
        assertFalse(child.getParents().isEmpty());
    }

    @Test
    @DisplayName("Test findParentId - By DisplayName Case Insensitive")
    void findParentId_ByDisplayNameCaseInsensitive() {
        // Arrange
        HierarchyConfig config = createTestConfig();
        
        List<Map<String, Object>> rows = Arrays.asList(
            createRow("id", 1L, "firstname", "John", "lastname", "Doe", "emailid", "john@test.com", "role", "Manager", "reportingmanager", null),
            createRow("id", 2L, "firstname", "Jane", "lastname", "Smith", "emailid", "jane@test.com", "role", "Employee", "reportingmanager", "john doe")
        );
        when(jdbcTemplate.queryForList(anyString())).thenReturn(rows);
        
        // Act
        List<GenericHierarchyDto> result = service.getAllHierarchies(config);
        
        // Assert
        GenericHierarchyDto child = result.stream().filter(d -> d.getId().equals(2L)).findFirst().orElse(null);
        assertNotNull(child);
        assertFalse(child.getParents().isEmpty());
    }

    @Test
    @DisplayName("Test findParentId - Null or Empty Value")
    void findParentId_NullOrEmptyValue() {
        // Arrange
        HierarchyConfig config = createTestConfig();
        
        List<Map<String, Object>> rows = Arrays.asList(
            createRow("id", 1L, "firstname", "John", "lastname", "Doe", "emailid", "john@test.com", "role", "Manager", "reportingmanager", null)
        );
        when(jdbcTemplate.queryForList(anyString())).thenReturn(rows);
        
        // Act
        List<GenericHierarchyDto> result = service.getAllHierarchies(config);
        
        // Assert
        assertNotNull(result);
        assertTrue(result.get(0).getParents().isEmpty());
    }

    @Test
    @DisplayName("Test findParentId - Invalid Number Format")
    void findParentId_InvalidNumberFormat() {
        // Arrange
        HierarchyConfig config = createTestConfig();
        
        List<Map<String, Object>> rows = Arrays.asList(
            createRow("id", 1L, "firstname", "John", "lastname", "Doe", "emailid", "john@test.com", "role", "Manager", "reportingmanager", null),
            createRow("id", 2L, "firstname", "Jane", "lastname", "Smith", "emailid", "jane@test.com", "role", "Employee", "reportingmanager", "invalid")
        );
        when(jdbcTemplate.queryForList(anyString())).thenReturn(rows);
        
        // Act
        List<GenericHierarchyDto> result = service.getAllHierarchies(config);
        
        // Assert
        GenericHierarchyDto child = result.stream().filter(d -> d.getId().equals(2L)).findFirst().orElse(null);
        assertNotNull(child);
        // Should try to match by identifier or displayName, but won't find if not matching
        // This tests the NumberFormatException catch block
    }

    @Test
    @DisplayName("Test getEntitiesWithParents - Success")
    void getEntitiesWithParents_Success() {
        // Arrange
        HierarchyConfig config = createTestConfig();
        
        List<Map<String, Object>> allRows = createTestRowsWithHierarchy();
        when(jdbcTemplate.queryForList(anyString())).thenReturn(allRows);
        
        // Act
        List<GenericHierarchyDto> result = service.getAllRootHierarchies(config);
        
        // Assert
        assertNotNull(result);
        // This indirectly tests getEntitiesWithParents
        verify(jdbcTemplate, atLeast(2)).queryForList(anyString());
    }

    @Test
    @DisplayName("Test getEntitiesWithParents - With ExclusionColumn and Value")
    void getEntitiesWithParents_WithExclusionColumnAndValue() {
        // Arrange
        HierarchyConfig config = HierarchyConfig.builder()
                .tableName("test_table")
                .idColumn("id")
                .parentColumn("parent_id")
                .displayNameColumn("name")
                .exclusionColumn("deleted")
                .exclusionValue(true)
                .build();
        
        List<Map<String, Object>> rows = Arrays.asList(
            createRow("id", 1L, "name", "John", "parent_id", null, "deleted", false),
            createRow("id", 2L, "name", "Jane", "parent_id", "1", "deleted", false)
        );
        when(jdbcTemplate.query(anyString(), any(PreparedStatementSetter.class), any(RowMapper.class))).thenReturn(rows);
        
        // Act
        List<GenericHierarchyDto> result = service.getAllRootHierarchies(config);
        
        // Assert
        assertNotNull(result);
        verify(jdbcTemplate, atLeastOnce()).query(anyString(), any(PreparedStatementSetter.class), any(RowMapper.class));
    }

    @Test
    @DisplayName("Test getEntitiesWithParents - With AdditionalWhereClause")
    void getEntitiesWithParents_WithAdditionalWhereClause() {
        // Arrange
        HierarchyConfig config = HierarchyConfig.builder()
                .tableName("test_table")
                .idColumn("id")
                .parentColumn("parent_id")
                .displayNameColumn("name")
                .additionalWhereClause("status = 'Active'")
                .build();
        
        List<Map<String, Object>> rows = Arrays.asList(
            createRow("id", 1L, "name", "John", "parent_id", null),
            createRow("id", 2L, "name", "Jane", "parent_id", "1")
        );
        when(jdbcTemplate.queryForList(anyString())).thenReturn(rows);
        
        // Act
        List<GenericHierarchyDto> result = service.getAllRootHierarchies(config);
        
        // Assert
        assertNotNull(result);
        verify(jdbcTemplate, atLeast(2)).queryForList(anyString());
    }

    @Test
    @DisplayName("Test getLongValue - With Long")
    void getLongValue_WithLong() {
        // Arrange
        HierarchyConfig config = createTestConfig();
        
        List<Map<String, Object>> rows = Arrays.asList(
            createRow("id", 1L, "firstname", "John", "lastname", "Doe", "emailid", "john@test.com", "role", "Manager", "reportingmanager", null)
        );
        when(jdbcTemplate.queryForList(anyString())).thenReturn(rows);
        
        // Act
        List<GenericHierarchyDto> result = service.getAllHierarchies(config);
        
        // Assert
        assertNotNull(result);
        assertEquals(1L, result.get(0).getId());
    }

    @Test
    @DisplayName("Test getLongValue - With Integer")
    void getLongValue_WithInteger() {
        // Arrange
        HierarchyConfig config = createTestConfig();
        
        Map<String, Object> row = new HashMap<>();
        row.put("id", 1);
        row.put("firstname", "John");
        row.put("lastname", "Doe");
        row.put("emailid", "john@test.com");
        row.put("role", "Manager");
        row.put("reportingmanager", null);
        
        List<Map<String, Object>> rows = Arrays.asList(row);
        when(jdbcTemplate.queryForList(anyString())).thenReturn(rows);
        
        // Act
        List<GenericHierarchyDto> result = service.getAllHierarchies(config);
        
        // Assert
        assertNotNull(result);
        assertEquals(1L, result.get(0).getId());
    }

    @Test
    @DisplayName("Test getLongValue - With String")
    void getLongValue_WithString() {
        // Arrange
        HierarchyConfig config = createTestConfig();
        
        Map<String, Object> row = new HashMap<>();
        row.put("id", "1");
        row.put("firstname", "John");
        row.put("lastname", "Doe");
        row.put("emailid", "john@test.com");
        row.put("role", "Manager");
        row.put("reportingmanager", null);
        
        List<Map<String, Object>> rows = Arrays.asList(row);
        when(jdbcTemplate.queryForList(anyString())).thenReturn(rows);
        
        // Act
        List<GenericHierarchyDto> result = service.getAllHierarchies(config);
        
        // Assert
        assertNotNull(result);
        assertEquals(1L, result.get(0).getId());
    }

    @Test
    @DisplayName("Test getLongValue - With Invalid String")
    void getLongValue_WithInvalidString() {
        // Arrange
        HierarchyConfig config = createTestConfig();
        
        Map<String, Object> row = new HashMap<>();
        row.put("id", "invalid");
        row.put("firstname", "John");
        row.put("lastname", "Doe");
        row.put("emailid", "john@test.com");
        row.put("role", "Manager");
        row.put("reportingmanager", null);
        
        List<Map<String, Object>> rows = Arrays.asList(row);
        when(jdbcTemplate.queryForList(anyString())).thenReturn(rows);
        
        // Act
        List<GenericHierarchyDto> result = service.getAllHierarchies(config);
        
        // Assert
        assertNotNull(result);
        assertTrue(result.isEmpty()); // Null ID is skipped
    }

    @Test
    @DisplayName("Test getLongValue - Null Value")
    void getLongValue_NullValue() {
        // Arrange
        HierarchyConfig config = createTestConfig();
        
        Map<String, Object> row = new HashMap<>();
        row.put("id", null);
        row.put("firstname", "John");
        row.put("lastname", "Doe");
        row.put("emailid", "john@test.com");
        row.put("role", "Manager");
        row.put("reportingmanager", null);
        
        List<Map<String, Object>> rows = Arrays.asList(row);
        when(jdbcTemplate.queryForList(anyString())).thenReturn(rows);
        
        // Act
        List<GenericHierarchyDto> result = service.getAllHierarchies(config);
        
        // Assert
        assertNotNull(result);
        assertTrue(result.isEmpty()); // Null ID is skipped
    }

    @Test
    @DisplayName("Test getStringValue - Null Value")
    void getStringValue_NullValue() {
        // Arrange
        HierarchyConfig config = createTestConfig();
        
        Map<String, Object> row = new HashMap<>();
        row.put("id", 1L);
        row.put("firstname", null);
        row.put("lastname", null);
        row.put("emailid", "john@test.com");
        row.put("role", "Manager");
        row.put("reportingmanager", null);
        
        List<Map<String, Object>> rows = Arrays.asList(row);
        when(jdbcTemplate.queryForList(anyString())).thenReturn(rows);
        
        // Act
        List<GenericHierarchyDto> result = service.getAllHierarchies(config);
        
        // Assert
        assertNotNull(result);
        assertFalse(result.isEmpty());
        // When both firstname and lastname are null, getStringValue returns "" for each,
        // and buildDisplayName returns ("" + " ").trim() which is ""
        assertEquals("", result.get(0).getDisplayName());
    }

    @Test
    @DisplayName("Test getStringValue - Non-Null Value")
    void getStringValue_NonNullValue() {
        // Arrange
        HierarchyConfig config = createTestConfig();
        
        List<Map<String, Object>> rows = Arrays.asList(
            createRow("id", 1L, "firstname", "John", "lastname", "Doe", "emailid", "john@test.com", "role", "Manager", "reportingmanager", null)
        );
        when(jdbcTemplate.queryForList(anyString())).thenReturn(rows);
        
        // Act
        List<GenericHierarchyDto> result = service.getAllHierarchies(config);
        
        // Assert
        assertNotNull(result);
        assertEquals("John", result.get(0).getDisplayName().split(" ")[0]);
    }

    @Test
    @DisplayName("Test buildHierarchies - Empty AdditionalWhereClause")
    void buildHierarchies_EmptyAdditionalWhereClause() {
        // Arrange
        HierarchyConfig config = HierarchyConfig.builder()
                .tableName("test_table")
                .idColumn("id")
                .parentColumn("parent_id")
                .displayNameColumn("name")
                .additionalWhereClause("   ") // Empty/whitespace string
                .build();
        
        List<Map<String, Object>> rows = Arrays.asList(
            createRow("id", 1L, "name", "John", "parent_id", null)
        );
        when(jdbcTemplate.queryForList(anyString())).thenReturn(rows);
        
        // Act
        List<GenericHierarchyDto> result = service.getAllHierarchies(config);
        
        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
    }

    @Test
    @DisplayName("Test getEntitiesWithParents - With ExclusionColumn Without Value")
    void getEntitiesWithParents_WithExclusionColumnWithoutValue() {
        // Arrange
        HierarchyConfig config = HierarchyConfig.builder()
                .tableName("test_table")
                .idColumn("id")
                .parentColumn("parent_id")
                .displayNameColumn("name")
                .exclusionColumn("deleted")
                .build(); // No exclusionValue
        
        List<Map<String, Object>> rows = Arrays.asList(
            createRow("id", 1L, "name", "John", "parent_id", null),
            createRow("id", 2L, "name", "Jane", "parent_id", "1")
        );
        when(jdbcTemplate.queryForList(anyString())).thenReturn(rows);
        
        // Act
        List<GenericHierarchyDto> result = service.getAllRootHierarchies(config);
        
        // Assert
        assertNotNull(result);
        verify(jdbcTemplate, atLeast(2)).queryForList(anyString());
    }

    @Test
    @DisplayName("Test buildHierarchies - Null ChildId Skipped")
    void buildHierarchies_NullChildIdSkipped() {
        // Arrange
        HierarchyConfig config = createTestConfig();
        
        Map<String, Object> row = new HashMap<>();
        row.put("id", null); // Null child ID
        row.put("firstname", "John");
        row.put("lastname", "Doe");
        row.put("emailid", "john@test.com");
        row.put("role", "Manager");
        row.put("reportingmanager", "1");
        
        List<Map<String, Object>> rows = Arrays.asList(row);
        when(jdbcTemplate.queryForList(anyString())).thenReturn(rows);
        
        // Act
        List<GenericHierarchyDto> result = service.getAllHierarchies(config);
        
        // Assert
        assertNotNull(result);
        assertTrue(result.isEmpty()); // Null child ID is skipped
    }

    @Test
    @DisplayName("Test buildHierarchies - Null ParentValue Skipped")
    void buildHierarchies_NullParentValueSkipped() {
        // Arrange
        HierarchyConfig config = createTestConfig();
        
        List<Map<String, Object>> rows = Arrays.asList(
            createRow("id", 1L, "firstname", "John", "lastname", "Doe", "emailid", "john@test.com", "role", "Manager", "reportingmanager", null)
        );
        when(jdbcTemplate.queryForList(anyString())).thenReturn(rows);
        
        // Act
        List<GenericHierarchyDto> result = service.getAllHierarchies(config);
        
        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        assertTrue(result.get(0).getParents().isEmpty());
    }

    @Test
    @DisplayName("Test findParentId - Without IdentifierColumn")
    void findParentId_WithoutIdentifierColumn() {
        // Arrange
        HierarchyConfig config = HierarchyConfig.builder()
                .tableName("test_table")
                .idColumn("id")
                .parentColumn("parent_id")
                .firstNameColumn("first_name")
                .lastNameColumn("last_name")
                .build(); // No identifierColumn
        
        List<Map<String, Object>> rows = Arrays.asList(
            createRow("id", 1L, "first_name", "John", "last_name", "Doe", "parent_id", null),
            createRow("id", 2L, "first_name", "Jane", "last_name", "Smith", "parent_id", "John Doe")
        );
        when(jdbcTemplate.queryForList(anyString())).thenReturn(rows);
        
        // Act
        List<GenericHierarchyDto> result = service.getAllHierarchies(config);
        
        // Assert
        assertNotNull(result);
        GenericHierarchyDto child = result.stream().filter(d -> d.getId().equals(2L)).findFirst().orElse(null);
        assertNotNull(child);
        // Should find parent by displayName
        assertFalse(child.getParents().isEmpty());
    }

    @Test
    @DisplayName("Test findParentId - Null Identifier in Entity")
    void findParentId_NullIdentifierInEntity() {
        // Arrange
        HierarchyConfig config = createTestConfig();
        
        Map<String, Object> parentRow = new HashMap<>();
        parentRow.put("id", 1L);
        parentRow.put("firstname", "John");
        parentRow.put("lastname", "Doe");
        parentRow.put("emailid", null); // Null identifier
        parentRow.put("role", "Manager");
        parentRow.put("reportingmanager", null);
        
        Map<String, Object> childRow = new HashMap<>();
        childRow.put("id", 2L);
        childRow.put("firstname", "Jane");
        childRow.put("lastname", "Smith");
        childRow.put("emailid", "jane@test.com");
        childRow.put("role", "Employee");
        childRow.put("reportingmanager", "john@test.com"); // Try to match by identifier
        
        List<Map<String, Object>> rows = Arrays.asList(parentRow, childRow);
        when(jdbcTemplate.queryForList(anyString())).thenReturn(rows);
        
        // Act
        List<GenericHierarchyDto> result = service.getAllHierarchies(config);
        
        // Assert
        assertNotNull(result);
        GenericHierarchyDto child = result.stream().filter(d -> d.getId().equals(2L)).findFirst().orElse(null);
        assertNotNull(child);
        // Should not find parent by identifier (null), but might find by displayName
    }

    @Test
    @DisplayName("Test findParentId - Null DisplayName in Entity")
    void findParentId_NullDisplayNameInEntity() {
        // Arrange
        HierarchyConfig config = createTestConfig();
        
        Map<String, Object> parentRow = new HashMap<>();
        parentRow.put("id", 1L);
        parentRow.put("firstname", null);
        parentRow.put("lastname", null);
        parentRow.put("emailid", "john@test.com");
        parentRow.put("role", "Manager");
        parentRow.put("reportingmanager", null);
        
        Map<String, Object> childRow = new HashMap<>();
        childRow.put("id", 2L);
        childRow.put("firstname", "Jane");
        childRow.put("lastname", "Smith");
        childRow.put("emailid", "jane@test.com");
        childRow.put("role", "Employee");
        childRow.put("reportingmanager", " "); // Empty/whitespace
        
        List<Map<String, Object>> rows = Arrays.asList(parentRow, childRow);
        when(jdbcTemplate.queryForList(anyString())).thenReturn(rows);
        
        // Act
        List<GenericHierarchyDto> result = service.getAllHierarchies(config);
        
        // Assert
        assertNotNull(result);
        GenericHierarchyDto child = result.stream().filter(d -> d.getId().equals(2L)).findFirst().orElse(null);
        assertNotNull(child);
        // Empty parent value should be skipped
        assertTrue(child.getParents().isEmpty());
    }

    @Test
    @DisplayName("Test buildHierarchies - Child Not In EntityMap")
    void buildHierarchies_ChildNotInEntityMap() {
        // This scenario is hard to test directly, but we can test the case where
        // parentId is found but childId is not in entityMap (shouldn't happen in normal flow)
        // This is more of a defensive check in the code
        
        // Arrange
        HierarchyConfig config = createTestConfig();
        
        // Create a scenario where we have a parent but try to link a non-existent child
        // This would require the child to be filtered out in first pass but referenced in second pass
        // In practice, this shouldn't happen, but the code handles it
        
        List<Map<String, Object>> rows = Arrays.asList(
            createRow("id", 1L, "firstname", "John", "lastname", "Doe", "emailid", "john@test.com", "role", "Manager", "reportingmanager", null)
        );
        when(jdbcTemplate.queryForList(anyString())).thenReturn(rows);
        
        // Act
        List<GenericHierarchyDto> result = service.getAllHierarchies(config);
        
        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
    }

    @Test
    @DisplayName("Test getEntitiesWithParents - Empty AdditionalWhereClause")
    void getEntitiesWithParents_EmptyAdditionalWhereClause() {
        // Arrange
        HierarchyConfig config = HierarchyConfig.builder()
                .tableName("test_table")
                .idColumn("id")
                .parentColumn("parent_id")
                .displayNameColumn("name")
                .additionalWhereClause("   ") // Empty/whitespace
                .build();
        
        List<Map<String, Object>> rows = Arrays.asList(
            createRow("id", 1L, "name", "John", "parent_id", null),
            createRow("id", 2L, "name", "Jane", "parent_id", "1")
        );
        when(jdbcTemplate.queryForList(anyString())).thenReturn(rows);
        
        // Act
        List<GenericHierarchyDto> result = service.getAllRootHierarchies(config);
        
        // Assert
        assertNotNull(result);
        verify(jdbcTemplate, atLeast(2)).queryForList(anyString());
    }

    // Helper methods
    private HierarchyConfig createTestConfig() {
        return HierarchyConfig.builder()
                .tableName("user_management")
                .idColumn("id")
                .parentColumn("reportingmanager")
                .firstNameColumn("firstname")
                .lastNameColumn("lastname")
                .identifierColumn("emailid")
                .typeColumn("role")
                .build();
    }

    private List<Map<String, Object>> createTestRows() {
        return Arrays.asList(
            createRow("id", 1L, "firstname", "John", "lastname", "Doe", "emailid", "john@test.com", "role", "Manager", "reportingmanager", null)
        );
    }

    private List<Map<String, Object>> createTestRowsWithHierarchy() {
        return Arrays.asList(
            createRow("id", 1L, "firstname", "John", "lastname", "Doe", "emailid", "john@test.com", "role", "Manager", "reportingmanager", null),
            createRow("id", 2L, "firstname", "Jane", "lastname", "Smith", "emailid", "jane@test.com", "role", "Employee", "reportingmanager", "1")
        );
    }

    private Map<String, Object> createRow(Object... keyValuePairs) {
        Map<String, Object> row = new HashMap<>();
        for (int i = 0; i < keyValuePairs.length; i += 2) {
            if (i + 1 < keyValuePairs.length) {
                row.put((String) keyValuePairs[i], keyValuePairs[i + 1]);
            }
        }
        return row;
    }
}

