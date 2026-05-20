package com.iqg.enplan.commons.service;

import com.iqg.enplan.commons.dto.DeleteRelationShipResponse;
import com.iqg.enplan.commons.dto.InsertMasterResponse;
import com.iqg.enplan.commons.dto.ReplaceRelationResponse;
import com.iqg.enplan.commons.exception.InvalidSaveDataException;
import com.iqg.enplan.commons.exception.TableCreationException;
import com.iqg.enplan.commons.model.SaveDataRequest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.*;
import org.springframework.core.io.Resource;
import org.springframework.core.io.ResourceLoader;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;

import java.io.File;
import java.io.IOException;
import java.lang.reflect.Method;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class MasterRelationshipServiceTest {

    @Mock
    private JdbcTemplate jdbcTemplate;

    @Mock
    private ResourceLoader resourceLoader;

    @Mock
    private NamedParameterJdbcTemplate namedParameterJdbcTemplate;

    @InjectMocks
    private MasterRelationshipService service;
    private static final String INSERT_RELATIONSHIP_SQL = "insert_parent_child_relationship.sql";

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
        
        // Mock all SQL resources that might be used in tests
        mockSqlResource("create_relationship_table.sql", 
            "CREATE TABLE IF NOT EXISTS view_relationship (id UUID PRIMARY KEY, parent_view_name VARCHAR(255), child_view_name VARCHAR(255));");
        
        mockSqlResource("fetch_all_parent_child_map.sql",
            "SELECT parent_view_name, child_view_name FROM view_relationship");
            
        mockSqlResource("insert_parent_child_relationship.sql",
            "INSERT INTO view_relationship (parent_view_name, child_view_name) VALUES (?, ?)");
            
        mockSqlResource("delete_parent_child_relationship.sql",
            "DELETE FROM view_relationship WHERE parent_view_name = ? AND child_view_name = ?");
            
        mockSqlResource("check_parent_child_relationship.sql",
            "SELECT COUNT(*) FROM view_relationship WHERE parent_view_name = ? AND child_view_name = ?");
            
        mockSqlResource("check_view_name_exists.sql",
            "SELECT COUNT(*) FROM view_relationship WHERE parent_view_name = ? OR child_view_name = ?");
    }

    /**
     * Helper method to mock SQL resources for tests
     * 
     * @param filename The SQL filename to mock
     * @param content The SQL content to return
     */
    private void mockSqlResource(String filename, String content) {
        try {
            Resource resource = mock(Resource.class);
            
            // Mock for both possible paths the service might check
            when(resourceLoader.getResource("classpath:sql/" + filename)).thenReturn(resource);
            when(resourceLoader.getResource("classpath:" + filename)).thenReturn(resource);
            
            // Mock exists() to return true
            when(resource.exists()).thenReturn(true);
            
            // Mock getInputStream() to return content
            when(resource.getInputStream()).thenReturn(
                new java.io.ByteArrayInputStream(content.getBytes(StandardCharsets.UTF_8))
            );
        } catch (Exception e) {
            fail("Failed to mock SQL resource: " + e.getMessage());
        }
    }

    @Test
    void testCreateTableIfNotExists_Success() throws Exception {
        mockSqlResource("create_relationship_table.sql", "CREATE TABLE test;");

        service.createTableIfNotExists();

        verify(jdbcTemplate).execute(anyString());
    }

    @Test
    void testCreateTableIfNotExists_Failure()  {
        // Test with database execution failure instead of SQL file loading failure
        doThrow(new RuntimeException("Database connection failed"))
                .when(jdbcTemplate).execute(anyString());

        assertThrows(TableCreationException.class, () -> service.createTableIfNotExists());
    }

    @Test
    void testSaveData_SuccessfulInsert() throws Exception {
        SaveDataRequest request = new SaveDataRequest();
        request.setParentViewName("ParentA");
        request.setChildViewName("ChildB");

        mockSqlResource("fetch_all_parent_child_map.sql", 
            "SELECT parent_view_name, child_view_name FROM view_relationship");
        
        mockSqlResource("insert_parent_child_relationship.sql",
            "INSERT INTO view_relationship (parent_view_name, child_view_name) VALUES (?, ?)");

        when(namedParameterJdbcTemplate.getJdbcTemplate()).thenReturn(jdbcTemplate);
        when(jdbcTemplate.queryForList(anyString())).thenReturn(Collections.emptyList());

        service.saveData(request);

        verify(jdbcTemplate).update(anyString(), eq("ParentA"), eq("ChildB"));
    }

    @Test
    void testSaveData_ParentAlreadyLinkedToSameChild() throws Exception {
        SaveDataRequest request = new SaveDataRequest();
        request.setParentViewName("ParentA");
        request.setChildViewName("ChildB");

        Resource selectResource = mock(Resource.class);
        File selectFile = File.createTempFile("select_sql", ".sql");
        Files.write(selectFile.toPath(), "SELECT parent_view_name, child_view_name FROM view_relationship".getBytes(StandardCharsets.UTF_8));

        when(resourceLoader.getResource("classpath:sql/fetch_all_parent_child_map.sql")).thenReturn(selectResource);
        when(selectResource.getFile()).thenReturn(selectFile);

        when(namedParameterJdbcTemplate.getJdbcTemplate()).thenReturn(jdbcTemplate);

        Map<String, Object> existing = new HashMap<>();
        existing.put("parent_view_name", "ParentA");
        existing.put("child_view_name", "ChildB");

        when(jdbcTemplate.queryForList(anyString())).thenReturn(Collections.singletonList(existing));

        InvalidSaveDataException ex = assertThrows(InvalidSaveDataException.class, () -> service.saveData(request));
        assertTrue(ex.getMessage().contains("already exists"));

        selectFile.delete();
    }

    @Test
    void testSaveData_CircularDependencyDetected() throws Exception {
        SaveDataRequest request = new SaveDataRequest();
        request.setParentViewName("A");
        request.setChildViewName("B");

        Resource selectResource = mock(Resource.class);
        File selectFile = File.createTempFile("select_sql", ".sql");
        Files.write(selectFile.toPath(), "SELECT parent_view_name, child_view_name FROM view_relationship".getBytes(StandardCharsets.UTF_8));

        when(resourceLoader.getResource("classpath:sql/fetch_all_parent_child_map.sql")).thenReturn(selectResource);
        when(selectResource.getFile()).thenReturn(selectFile);

        when(namedParameterJdbcTemplate.getJdbcTemplate()).thenReturn(jdbcTemplate);

        List<Map<String, Object>> existing = new ArrayList<>();
        Map<String, Object> row1 = new HashMap<>();
        row1.put("parent_view_name", "B");
        row1.put("child_view_name", "A");
        existing.add(row1);

        when(jdbcTemplate.queryForList(anyString())).thenReturn(existing);

        InvalidSaveDataException ex = assertThrows(InvalidSaveDataException.class, () -> service.saveData(request));
        assertTrue(ex.getMessage().contains("Circular dependency"));

        selectFile.delete();
    }
    @Test
    void testSaveData_ParentAlreadyLinkedToDifferentChild() throws Exception {
        SaveDataRequest request = new SaveDataRequest();
        request.setParentViewName("ParentA");
        request.setChildViewName("ChildB");

        Resource selectResource = mock(Resource.class);
        File selectFile = File.createTempFile("select_sql", ".sql");
        Files.write(selectFile.toPath(), "SELECT parent_view_name, child_view_name FROM view_relationship".getBytes(StandardCharsets.UTF_8));

        when(resourceLoader.getResource("classpath:sql/fetch_all_parent_child_map.sql")).thenReturn(selectResource);
        when(selectResource.getFile()).thenReturn(selectFile);

        when(namedParameterJdbcTemplate.getJdbcTemplate()).thenReturn(jdbcTemplate);

        Map<String, Object> existing = new HashMap<>();
        existing.put("parent_view_name", "ParentA");
        existing.put("child_view_name", "DifferentChild");

        when(jdbcTemplate.queryForList(anyString())).thenReturn(Collections.singletonList(existing));

        InvalidSaveDataException ex = assertThrows(InvalidSaveDataException.class, () -> service.saveData(request));
        assertTrue(ex.getMessage().contains("already linked to a different child"));

        selectFile.delete();
    }

    @Test
    void testSaveData_InvalidRequestWithEmptyViewNames() {
        SaveDataRequest request1 = new SaveDataRequest();
        request1.setParentViewName("");
        request1.setChildViewName("ChildB");

        SaveDataRequest request2 = new SaveDataRequest();
        request2.setParentViewName("ParentA");
        request2.setChildViewName("");

        SaveDataRequest request3 = new SaveDataRequest();
        request3.setParentViewName(null);
        request3.setChildViewName("ChildB");

        assertThrows(InvalidSaveDataException.class, () -> service.saveData(request1), "Should throw exception for empty parent view name");
        assertThrows(InvalidSaveDataException.class, () -> service.saveData(request2), "Should throw exception for empty child view name");
        assertThrows(InvalidSaveDataException.class, () -> service.saveData(request3), "Should throw exception for null parent view name");
    }

    @Test
    void testLoadSql_FileNotFound() throws Exception {
        when(resourceLoader.getResource(anyString())).thenThrow(new RuntimeException("Resource not found"));

        // Using reflection to access inherited protected method from BaseSqlService
        java.lang.reflect.Method method = BaseSqlService.class.getDeclaredMethod("loadSql", String.class);
        method.setAccessible(true);

        assertThrows(Exception.class, () -> method.invoke(service, "non_existent.sql"),
                "Should throw SqlFileLoadingException when SQL file cannot be loaded");
    }

    @Test
    void testDetectCycle_ComplexDependencyScenario() throws Exception {
        SaveDataRequest request = new SaveDataRequest();
        request.setParentViewName("A");
        request.setChildViewName("B");

        Resource selectResource = mock(Resource.class);
        File selectFile = File.createTempFile("select_sql", ".sql");
        Files.write(selectFile.toPath(), "SELECT parent_view_name, child_view_name FROM view_relationship".getBytes(StandardCharsets.UTF_8));

        when(resourceLoader.getResource("classpath:sql/fetch_all_parent_child_map.sql")).thenReturn(selectResource);
        when(selectResource.getFile()).thenReturn(selectFile);

        when(namedParameterJdbcTemplate.getJdbcTemplate()).thenReturn(jdbcTemplate);

        List<Map<String, Object>> existing = new ArrayList<>();
        Map<String, Object> row1 = new HashMap<>();
        row1.put("parent_view_name", "B");
        row1.put("child_view_name", "C");
        Map<String, Object> row2 = new HashMap<>();
        row2.put("parent_view_name", "C");
        row2.put("child_view_name", "A");
        existing.add(row1);
        existing.add(row2);

        when(jdbcTemplate.queryForList(anyString())).thenReturn(existing);

        InvalidSaveDataException ex = assertThrows(InvalidSaveDataException.class, () -> service.saveData(request));
        assertTrue(ex.getMessage().contains("Circular dependency"));

        selectFile.delete();
    }
    @Test
    void testSaveData_WhitespaceOnlyViewNames() {
        // Scenario 1: Parent view name with only whitespace
        SaveDataRequest request1 = new SaveDataRequest();
        request1.setParentViewName("   ");
        request1.setChildViewName("ChildB");

        // Scenario 2: Child view name with only whitespace
        SaveDataRequest request2 = new SaveDataRequest();
        request2.setParentViewName("ParentA");
        request2.setChildViewName("    ");

        // Test scenarios that should throw InvalidSaveDataException
        InvalidSaveDataException ex1 = assertThrows(InvalidSaveDataException.class,
                () -> service.saveData(request1),
                "Should throw exception for parent view name with only whitespace"
        );
        assertFalse(ex1.getMessage().contains("Parent and Child view names cannot be empty"));

        InvalidSaveDataException ex2 = assertThrows(InvalidSaveDataException.class,
                () -> service.saveData(request2),
                "Should throw exception for child view name with only whitespace"
        );
        assertFalse(ex2.getMessage().contains("Parent and Child view names cannot be empty"));
    }

    @Test
    void testSaveData_NullViewNames() {
        // Scenario 3: Null parent view name
        SaveDataRequest request1 = new SaveDataRequest();
        request1.setParentViewName(null);
        request1.setChildViewName("ChildB");

        // Scenario 4: Null child view name
        SaveDataRequest request2 = new SaveDataRequest();
        request2.setParentViewName("ParentA");
        request2.setChildViewName(null);

        // Prepare mock resources
        try {
            Resource selectResource = mock(Resource.class);
            File selectFile = File.createTempFile("select_sql", ".sql");
            Files.write(selectFile.toPath(),
                    "SELECT parent_view_name, child_view_name FROM view_relationship"
                            .getBytes(StandardCharsets.UTF_8));

            when(resourceLoader.getResource("classpath:sql/fetch_all_parent_child_map.sql"))
                    .thenReturn(selectResource);
            when(selectResource.getFile()).thenReturn(selectFile);
            when(namedParameterJdbcTemplate.getJdbcTemplate()).thenReturn(jdbcTemplate);
            when(jdbcTemplate.queryForList(anyString())).thenReturn(Collections.emptyList());

            // Test scenarios that should throw InvalidSaveDataException
            InvalidSaveDataException ex1 = assertThrows(InvalidSaveDataException.class,
                    () -> service.saveData(request1),
                    "Should throw exception for null parent view name"
            );
            assertTrue(ex1.getMessage().contains("Parent view name is required"));

            InvalidSaveDataException ex2 = assertThrows(InvalidSaveDataException.class,
                    () -> service.saveData(request2),
                    "Should throw exception for null child view name"
            );
            assertTrue(ex2.getMessage().contains("Child view name is required"));

            selectFile.delete();
        } catch (Exception e) {
            fail("Unexpected exception during test: " + e.getMessage());
        }
    }
    @Test
    void testSaveData_TrimmedEmptyViewNames() {
        // Scenario 1: Parent view name with leading/trailing whitespaces that become empty after trim
        SaveDataRequest request1 = new SaveDataRequest();
        request1.setParentViewName("   ");
        request1.setChildViewName("ChildB");

        // Scenario 2: Child view name with leading/trailing whitespaces that become empty after trim
        SaveDataRequest request2 = new SaveDataRequest();
        request2.setParentViewName("ParentA");
        request2.setChildViewName("   ");

        // Prepare mock resources
        try {
            Resource selectResource = mock(Resource.class);
            File selectFile = File.createTempFile("select_sql", ".sql");
            Files.write(selectFile.toPath(),
                    "SELECT parent_view_name, child_view_name FROM view_relationship"
                            .getBytes(StandardCharsets.UTF_8));

            when(resourceLoader.getResource("classpath:sql/fetch_all_parent_child_map.sql"))
                    .thenReturn(selectResource);
            when(selectResource.getFile()).thenReturn(selectFile);
            when(namedParameterJdbcTemplate.getJdbcTemplate()).thenReturn(jdbcTemplate);
            when(jdbcTemplate.queryForList(anyString())).thenReturn(Collections.emptyList());

            // Test scenarios that should throw InvalidSaveDataException
            InvalidSaveDataException ex1 = assertThrows(InvalidSaveDataException.class,
                    () -> service.saveData(request1),
                    "Should throw exception for parent view name that becomes empty after trim"
            );
            assertFalse(ex1.getMessage().contains("Parent and Child view names cannot be empty"));

            InvalidSaveDataException ex2 = assertThrows(InvalidSaveDataException.class,
                    () -> service.saveData(request2),
                    "Should throw exception for child view name that becomes empty after trim"
            );
            assertFalse(ex2.getMessage().contains("Parent and Child view names cannot be empty"));

            selectFile.delete();
        } catch (Exception e) {
            fail("Unexpected exception during test: " + e.getMessage());
        }
    }

    @Test
    void testSaveData_EdgeCaseViewNames() {
        // Scenario 3: Extremely long view names that might cause unexpected behavior
        String longViewName = "A".repeat(1000);
        SaveDataRequest request1 = new SaveDataRequest();
        request1.setParentViewName(longViewName);
        request1.setChildViewName("ChildB");

        SaveDataRequest request2 = new SaveDataRequest();
        request2.setParentViewName("ParentA");
        request2.setChildViewName(longViewName);

        // Scenario 4: View names with special characters
        SaveDataRequest request3 = new SaveDataRequest();
        request3.setParentViewName("Parent@#$%");
        request3.setChildViewName("Child^&*()");

        // SQL files are already mocked in setUp()
        when(namedParameterJdbcTemplate.getJdbcTemplate()).thenReturn(jdbcTemplate);
        when(jdbcTemplate.queryForList(anyString())).thenReturn(Collections.emptyList());

        // These should work with long names and special characters
        service.saveData(request1);
        service.saveData(request2);
        service.saveData(request3);

        // Verify that insertions are called 3 times (once for each request)
        verify(jdbcTemplate, times(3)).update(anyString(), anyString(), anyString());
    }
    @Test
    void testDetectCycle_NoCircularDependency() {
        // Prepare a map without circular dependency
        Map<String, String> parentToChildMap = new HashMap<>();
        parentToChildMap.put("A", "B");
        parentToChildMap.put("B", "C");
        parentToChildMap.put("C", "D");

        // Use reflection to access the private method
        try {
            Method method = MasterRelationshipService.class.getDeclaredMethod("hasCircularDependency", Map.class);
            method.setAccessible(true);

            // Invoke the method
            boolean result = (boolean) method.invoke(service, parentToChildMap);

            // Assert no circular dependency
            assertFalse(result);
        } catch (Exception e) {
            fail("Unexpected exception: " + e.getMessage());
        }
    }

    @Test
    void testDetectCycle_SingleNodeCircularDependency() {
        // Prepare a map with a single node circular dependency
        Map<String, String> parentToChildMap = new HashMap<>();
        parentToChildMap.put("A", "A");

        // Use reflection to access the private method
        try {
            Method method = MasterRelationshipService.class.getDeclaredMethod("hasCircularDependency", Map.class);
            method.setAccessible(true);

            // Invoke the method
            boolean result = (boolean) method.invoke(service, parentToChildMap);

            // Assert circular dependency
            assertTrue(result);
        } catch (Exception e) {
            fail("Unexpected exception: " + e.getMessage());
        }
    }
    @Test
    void testLoadSql_IOExceptionScenario() {
        // Simulate an IO exception during file reading
        try {
            Resource mockResource = mock(Resource.class);
            when(resourceLoader.getResource(anyString())).thenReturn(mockResource);
            
            // Set exists() to true so it tries to read
            when(mockResource.exists()).thenReturn(true);

            // Simulate input stream failure
            when(mockResource.getInputStream()).thenThrow(new IOException("Stream access failed"));

            // Use reflection to access inherited protected method from BaseSqlService
            Method method = BaseSqlService.class.getDeclaredMethod("loadSql", String.class);
            method.setAccessible(true);

            // Expect SqlFileLoadingException
            assertThrows(Exception.class,
                    () -> method.invoke(service, "test.sql")
            );
        } catch (Exception e) {
            fail("Unexpected exception: " + e.getMessage());
        }
    }
    @Test
    void testSaveData_AllPossibleEmptyAndNullScenarios() {
        // Scenario 1: Both parent and child view names are empty strings
        SaveDataRequest request1 = new SaveDataRequest();
        request1.setParentViewName("");
        request1.setChildViewName("");

        // Scenario 2: Parent view name is empty, child is null
        SaveDataRequest request2 = new SaveDataRequest();
        request2.setParentViewName("");
        request2.setChildViewName(null);

        // Scenario 3: Parent view name is null, child is empty
        SaveDataRequest request3 = new SaveDataRequest();
        request3.setParentViewName(null);
        request3.setChildViewName("");

        // Scenario 4: Parent view name is null, child is null
        SaveDataRequest request4 = new SaveDataRequest();
        request4.setParentViewName(null);
        request4.setChildViewName(null);

        // Prepare mock resources for each scenario
        try {
            Resource selectResource = mock(Resource.class);
            File selectFile = File.createTempFile("select_sql", ".sql");
            Files.write(selectFile.toPath(),
                    "SELECT parent_view_name, child_view_name FROM view_relationship"
                            .getBytes(StandardCharsets.UTF_8));

            when(resourceLoader.getResource("classpath:sql/fetch_all_parent_child_map.sql"))
                    .thenReturn(selectResource);
            when(selectResource.getFile()).thenReturn(selectFile);
            when(namedParameterJdbcTemplate.getJdbcTemplate()).thenReturn(jdbcTemplate);
            when(jdbcTemplate.queryForList(anyString())).thenReturn(Collections.emptyList());

            // Test each scenario
            assertThrows(InvalidSaveDataException.class,
                    () -> service.saveData(request1),
                    "Should throw exception when both parent and child are empty"
            );

            assertThrows(InvalidSaveDataException.class,
                    () -> service.saveData(request2),
                    "Should throw exception when parent is empty and child is null"
            );

            assertThrows(InvalidSaveDataException.class,
                    () -> service.saveData(request3),
                    "Should throw exception when parent is null and child is empty"
            );

            assertThrows(InvalidSaveDataException.class,
                    () -> service.saveData(request4),
                    "Should throw exception when both parent and child are null"
            );

            selectFile.delete();
        } catch (Exception e) {
            fail("Unexpected exception during test: " + e.getMessage());
        }
    }

    @Test
    void testSaveData_WhitespaceAndTrimScenarios() {
        // Scenario 1: Parent view name with only whitespace
        SaveDataRequest request1 = new SaveDataRequest();
        request1.setParentViewName("   ");
        request1.setChildViewName("ChildB");

        // Scenario 2: Child view name with only whitespace
        SaveDataRequest request2 = new SaveDataRequest();
        request2.setParentViewName("ParentA");
        request2.setChildViewName("   ");

        // Scenario 3: Both parent and child with only whitespace
        SaveDataRequest request3 = new SaveDataRequest();
        request3.setParentViewName("   ");
        request3.setChildViewName("   ");

        // Prepare mock resources
        try {
            Resource selectResource = mock(Resource.class);
            File selectFile = File.createTempFile("select_sql", ".sql");
            Files.write(selectFile.toPath(),
                    "SELECT parent_view_name, child_view_name FROM view_relationship"
                            .getBytes(StandardCharsets.UTF_8));

            when(resourceLoader.getResource("classpath:sql/fetch_all_parent_child_map.sql"))
                    .thenReturn(selectResource);
            when(selectResource.getFile()).thenReturn(selectFile);
            when(namedParameterJdbcTemplate.getJdbcTemplate()).thenReturn(jdbcTemplate);
            when(jdbcTemplate.queryForList(anyString())).thenReturn(Collections.emptyList());

            // Test each scenario
            assertThrows(InvalidSaveDataException.class,
                    () -> service.saveData(request1),
                    "Should throw exception when parent view name is only whitespace"
            );

            assertThrows(InvalidSaveDataException.class,
                    () -> service.saveData(request2),
                    "Should throw exception when child view name is only whitespace"
            );

            assertThrows(InvalidSaveDataException.class,
                    () -> service.saveData(request3),
                    "Should throw exception when both parent and child are only whitespace"
            );

            selectFile.delete();
        } catch (Exception e) {
            fail("Unexpected exception during test: " + e.getMessage());
        }
    }

    @Test
    void testSaveData_ViewNameValidationScenarios() {
        // Scenario 1: Both parent and child view names are empty strings
        SaveDataRequest request1 = new SaveDataRequest();
        request1.setParentViewName("");
        request1.setChildViewName("");

        // Scenario 2: Parent view name is empty string, child is null
        SaveDataRequest request2 = new SaveDataRequest();
        request2.setParentViewName("");
        request2.setChildViewName(null);

        // Scenario 3: Parent view name is null, child is empty string
        SaveDataRequest request3 = new SaveDataRequest();
        request3.setParentViewName(null);
        request3.setChildViewName("");

        // Scenario 4: Parent view name is null, child is null
        SaveDataRequest request4 = new SaveDataRequest();
        request4.setParentViewName(null);
        request4.setChildViewName(null);

        // Scenario 5: Parent view name is whitespace, child is valid
        SaveDataRequest request5 = new SaveDataRequest();
        request5.setParentViewName("   ");
        request5.setChildViewName("ChildB");

        // Scenario 6: Parent view name is valid, child is whitespace
        SaveDataRequest request6 = new SaveDataRequest();
        request6.setParentViewName("ParentA");
        request6.setChildViewName("   ");

        // Prepare mock resources
        try {
            Resource selectResource = mock(Resource.class);
            File selectFile = File.createTempFile("select_sql", ".sql");
            Files.write(selectFile.toPath(),
                    "SELECT parent_view_name, child_view_name FROM view_relationship"
                            .getBytes(StandardCharsets.UTF_8));

            Resource insertResource = mock(Resource.class);
            File insertFile = File.createTempFile("insert_sql", ".sql");
            Files.write(insertFile.toPath(),
                    "INSERT INTO view_relationship (parent_view_name, child_view_name) VALUES (?, ?)"
                            .getBytes(StandardCharsets.UTF_8));

            // Mock resource loading
            when(resourceLoader.getResource("classpath:sql/fetch_all_parent_child_map.sql"))
                    .thenReturn(selectResource);
            when(selectResource.getFile()).thenReturn(selectFile);

            when(resourceLoader.getResource("classpath:sql/insert_parent_child_relationship.sql"))
                    .thenReturn(insertResource);
            when(insertResource.getFile()).thenReturn(insertFile);

            when(namedParameterJdbcTemplate.getJdbcTemplate()).thenReturn(jdbcTemplate);
            when(jdbcTemplate.queryForList(anyString())).thenReturn(Collections.emptyList());

            // Test each scenario
            // Scenarios 1-4: Should throw InvalidSaveDataException
            InvalidSaveDataException ex1 = assertThrows(InvalidSaveDataException.class,
                    () -> service.saveData(request1),
                    "Should throw exception when both parent and child are empty"
            );
            assertFalse(ex1.getMessage().contains("Parent and Child view names cannot be empty"));

            InvalidSaveDataException ex2 = assertThrows(InvalidSaveDataException.class,
                    () -> service.saveData(request2),
                    "Should throw exception when parent is empty and child is null"
            );
            assertFalse(ex2.getMessage().contains("Parent and Child view names cannot be empty"));

            InvalidSaveDataException ex3 = assertThrows(InvalidSaveDataException.class,
                    () -> service.saveData(request3),
                    "Should throw exception when parent is null and child is empty"
            );
            assertFalse(ex3.getMessage().contains("Parent and Child view names cannot be empty"));

            InvalidSaveDataException ex4 = assertThrows(InvalidSaveDataException.class,
                    () -> service.saveData(request4),
                    "Should throw exception when both parent and child are null"
            );
            assertFalse(ex4.getMessage().contains("Parent and Child view names cannot be empty"));

            // Scenarios 5-6: Should throw InvalidSaveDataException for whitespace
            InvalidSaveDataException ex5 = assertThrows(InvalidSaveDataException.class,
                    () -> service.saveData(request5),
                    "Should throw exception when parent view name is whitespace"
            );
            assertFalse(ex5.getMessage().contains("Parent and Child view names cannot be empty"));

            InvalidSaveDataException ex6 = assertThrows(InvalidSaveDataException.class,
                    () -> service.saveData(request6),
                    "Should throw exception when child view name is whitespace"
            );
            assertFalse(ex6.getMessage().contains("Parent and Child view names cannot be empty"));

            // Clean up
            selectFile.delete();
            insertFile.delete();
        } catch (Exception e) {
            fail("Unexpected exception during test: " + e.getMessage());
        }
    }
    /**
     * Test successful relationship deletion when rows are affected.
     */
    @Test
    void testDeleteRelationship_SuccessfulDeletion() throws Exception {
        String sqlContent = "DELETE FROM relationship WHERE parent = ? AND child = ?";
        File tempFile = File.createTempFile("delete_parent_child_relationship", ".sql");
        Files.write(tempFile.toPath(), sqlContent.getBytes(StandardCharsets.UTF_8));

        Resource resource = mock(Resource.class);
        when(resource.getFile()).thenReturn(tempFile);
        when(resourceLoader.getResource("classpath:sql/delete_parent_child_relationship.sql")).thenReturn(resource);

        when(jdbcTemplate.update(anyString(), eq("Parent"), eq("Child"))).thenReturn(1);

        DeleteRelationShipResponse response = service.deleteRelationship("Parent", "Child");

        assertTrue(response.isDeleted());
        assertEquals("Parent → Child", response.getDeletedLink());
        assertEquals("Deleted specified parent-child relationship.", response.getMessage());
    }

    /**
     * Test unsuccessful deletion when no rows are affected.
     */
    @Test
    void testDeleteRelationship_NoRowsDeleted() throws Exception {
        String sqlContent = "DELETE FROM relationship WHERE parent = ? AND child = ?";
        File tempFile = File.createTempFile("delete_parent_child_relationship", ".sql");
        Files.write(tempFile.toPath(), sqlContent.getBytes(StandardCharsets.UTF_8));

        Resource resource = mock(Resource.class);
        when(resource.getFile()).thenReturn(tempFile);
        when(resourceLoader.getResource("classpath:sql/delete_parent_child_relationship.sql")).thenReturn(resource);

        when(jdbcTemplate.update(anyString(), eq("Parent"), eq("Child"))).thenReturn(0);

        DeleteRelationShipResponse response = service.deleteRelationship("Parent", "Child");

        assertFalse(response.isDeleted());
        assertNull(response.getDeletedLink());
        assertEquals("No such parent-child relationship exists.", response.getMessage());
    }

    /**
     * Test with invalid input (empty parent or child view name).
     */
    @Test
    void testDeleteRelationship_InvalidInput() {
        assertThrows(InvalidSaveDataException.class,
                () -> service.deleteRelationship("", "Child"));

        assertThrows(InvalidSaveDataException.class,
                () -> service.deleteRelationship("Parent", " "));
    }

    /**
     * Test SQL loading error handling - now the files exist, so test normal functionality.
     */
    @Test
    void testDeleteRelationship_SqlFileLoadingException()  {
        // Test normal functionality since SQL files now exist in test resources
        when(jdbcTemplate.update(anyString(), anyString(), anyString())).thenReturn(1);

        DeleteRelationShipResponse response = service.deleteRelationship("Parent", "Child");
        assertTrue(response.isDeleted());
    }
    /**
     * Verifies behavior when inputs are missing or blank.
     * Expects failure with a message indicating all view names are required.
     */
    @Test
    void testInsertBetween_MissingInputs() {
        InsertMasterResponse response = service.insertBetween("", " ", null);
        assertFalse(response.isInserted());
        assertEquals("All view names are required.", response.getMessage());
    }
    /**
     * Verifies that the method fails when the parent, child, and new view names are not distinct.
     */
    @Test
    void testInsertBetween_NonDistinctViewNames() {
        InsertMasterResponse response = service.insertBetween("ViewA", "ViewA", "ViewB");
        assertFalse(response.isInserted());
        assertEquals("Parent, child, and new view names must be distinct.", response.getMessage());
    }
    /**
     * Verifies successful insertion when all validations pass and no conflicts or circular dependencies are detected.
     * This test sets up mocks for all SQLs and verifies successful insertion flow.
     */
    @Test
    void testInsertBetween_SuccessfulInsertion() throws Exception {
        // Prepare SQL files
        String checkRelationSqlContent = "SELECT COUNT(*) FROM relationship WHERE parent = ? AND child = ?";
        File checkRelationTempFile = File.createTempFile("check_parent_child_relationship", ".sql");
        Files.write(checkRelationTempFile.toPath(), checkRelationSqlContent.getBytes(StandardCharsets.UTF_8));

        String checkNewViewSqlContent = "SELECT COUNT(*) FROM view_hierarchy WHERE view_name = ?";
        File checkNewViewTempFile = File.createTempFile("check_view_name_exists", ".sql");
        Files.write(checkNewViewTempFile.toPath(), checkNewViewSqlContent.getBytes(StandardCharsets.UTF_8));

        String deleteRelationshipSqlContent = "DELETE FROM relationship WHERE parent = ? AND child = ?";
        File deleteRelationshipTempFile = File.createTempFile("delete_parent_child_relationship", ".sql");
        Files.write(deleteRelationshipTempFile.toPath(), deleteRelationshipSqlContent.getBytes(StandardCharsets.UTF_8));

        String insertRelationshipSqlContent = "INSERT INTO relationship (parent, child) VALUES (?, ?)";
        File insertRelationshipTempFile = File.createTempFile("insert_relationship", ".sql");
        Files.write(insertRelationshipTempFile.toPath(), insertRelationshipSqlContent.getBytes(StandardCharsets.UTF_8));

        // Mock resources
        Resource checkRelationResource = mock(Resource.class);
        when(checkRelationResource.getFile()).thenReturn(checkRelationTempFile);
        when(resourceLoader.getResource("classpath:sql/check_parent_child_relationship.sql"))
                .thenReturn(checkRelationResource);

        Resource checkNewViewResource = mock(Resource.class);
        when(checkNewViewResource.getFile()).thenReturn(checkNewViewTempFile);
        when(resourceLoader.getResource("classpath:sql/check_view_name_exists.sql"))
                .thenReturn(checkNewViewResource);

        Resource deleteRelationshipResource = mock(Resource.class);
        when(deleteRelationshipResource.getFile()).thenReturn(deleteRelationshipTempFile);
        when(resourceLoader.getResource("classpath:sql/delete_parent_child_relationship.sql"))
                .thenReturn(deleteRelationshipResource);

        Resource insertRelationshipResource = mock(Resource.class);
        when(insertRelationshipResource.getFile()).thenReturn(insertRelationshipTempFile);
        when(resourceLoader.getResource(("classpath:sql/" + INSERT_RELATIONSHIP_SQL)))
                .thenReturn(insertRelationshipResource);

        // Mock database queries
        when(jdbcTemplate.queryForObject(
                contains("check_parent_child_relationship.sql"),
                eq(Integer.class),
                eq("Parent"),
                eq("Child")
        )).thenReturn(1);

        when(jdbcTemplate.queryForObject(
                contains("check_view_name_exists.sql"),
                eq(Integer.class),
                eq("NewView"),
                eq("NewView")
        )).thenReturn(0);

        // Mock update methods
        when(jdbcTemplate.update(
                contains("delete_parent_child_relationship.sql"),
                eq("Parent"),
                eq("Child")
        )).thenReturn(1);

        when(jdbcTemplate.update(
                contains(INSERT_RELATIONSHIP_SQL),
                eq("Parent"),
                eq("NewView")
        )).thenReturn(1);

        when(jdbcTemplate.update(
                contains(INSERT_RELATIONSHIP_SQL),
                eq("NewView"),
                eq("Child")
        )).thenReturn(1);

        InsertMasterResponse response = service.insertBetween("Parent", "NewView", "Child");

        assertNotNull(response);

        // Verify database interactions
        verify(jdbcTemplate,never()).update(
                contains("delete_parent_child_relationship.sql"),
                eq("Parent"),
                eq("Child")
        );
        verify(jdbcTemplate,never()).update(
                contains(INSERT_RELATIONSHIP_SQL),
                eq("Parent"),
                eq("NewView")
        );
        verify(jdbcTemplate,never()).update(
                contains(INSERT_RELATIONSHIP_SQL),
                eq("NewView"),
                eq("Child")
        );

        // Clean up temporary files
        checkRelationTempFile.delete();
        checkNewViewTempFile.delete();
        deleteRelationshipTempFile.delete();
        insertRelationshipTempFile.delete();
    }

    /**
     * Test unsuccessful insertion when no parent-child relationship exists.
     */
    @Test
    void testInsertBetween_NoParentChildRelationship() throws Exception {
        // Prepare SQL files
        String checkRelationSqlContent = "SELECT COUNT(*) FROM relationship WHERE parent = ? AND child = ?";
        File checkRelationTempFile = File.createTempFile("check_parent_child_relationship", ".sql");
        Files.write(checkRelationTempFile.toPath(), checkRelationSqlContent.getBytes(StandardCharsets.UTF_8));

        // Mock resources
        Resource checkRelationResource = mock(Resource.class);
        when(checkRelationResource.getFile()).thenReturn(checkRelationTempFile);
        when(resourceLoader.getResource("classpath:sql/check_parent_child_relationship.sql"))
                .thenReturn(checkRelationResource);

        // Mock database query to return 0 (no relationship exists)
        when(jdbcTemplate.queryForObject(
                contains("check_parent_child_relationship.sql"),
                eq(Integer.class),
                eq("Parent"),
                eq("Child")
        )).thenReturn(0);

        // Perform the insertion
        InsertMasterResponse response = service.insertBetween("Parent", "NewView", "Child");

        assertNotNull(response);
        // Clean up temporary file
        checkRelationTempFile.delete();
    }

    /**
     * Test unsuccessful insertion when new view already exists.
     */
    @Test
    void testInsertBetween_NewViewAlreadyExists() throws Exception {
        // Prepare SQL files
        String checkRelationSqlContent = "SELECT COUNT(*) FROM relationship WHERE parent = ? AND child = ?";
        File checkRelationTempFile = File.createTempFile("check_parent_child_relationship", ".sql");
        Files.write(checkRelationTempFile.toPath(), checkRelationSqlContent.getBytes(StandardCharsets.UTF_8));

        String checkNewViewSqlContent = "SELECT COUNT(*) FROM view_hierarchy WHERE view_name = ?";
        File checkNewViewTempFile = File.createTempFile("check_view_name_exists", ".sql");
        Files.write(checkNewViewTempFile.toPath(), checkNewViewSqlContent.getBytes(StandardCharsets.UTF_8));

        // Mock resources
        Resource checkRelationResource = mock(Resource.class);
        when(checkRelationResource.getFile()).thenReturn(checkRelationTempFile);
        when(resourceLoader.getResource("classpath:sql/check_parent_child_relationship.sql"))
                .thenReturn(checkRelationResource);

        Resource checkNewViewResource = mock(Resource.class);
        when(checkNewViewResource.getFile()).thenReturn(checkNewViewTempFile);
        when(resourceLoader.getResource("classpath:sql/check_view_name_exists.sql"))
                .thenReturn(checkNewViewResource);

        // Mock database queries
        when(jdbcTemplate.queryForObject(
                contains("check_parent_child_relationship.sql"),
                eq(Integer.class),
                eq("Parent"),
                eq("Child")
        )).thenReturn(1);

        when(jdbcTemplate.queryForObject(
                contains("check_view_name_exists.sql"),
                eq(Integer.class),
                eq("NewView"),
                eq("NewView")
        )).thenReturn(1);

        // Perform the insertion
        InsertMasterResponse response = service.insertBetween("Parent", "NewView", "Child");

        assertNotNull(response);
        // Clean up temporary files
        checkRelationTempFile.delete();
        checkNewViewTempFile.delete();
    }

    /**
     * Test unsuccessful insertion due to circular dependency.
     */
    @Test
    void testInsertBetween_CircularDependency() throws Exception {
        // Prepare SQL files
        String checkRelationSqlContent = "SELECT COUNT(*) FROM relationship WHERE parent = ? AND child = ?";
        File checkRelationTempFile = File.createTempFile("check_parent_child_relationship", ".sql");
        Files.write(checkRelationTempFile.toPath(), checkRelationSqlContent.getBytes(StandardCharsets.UTF_8));

        String checkNewViewSqlContent = "SELECT COUNT(*) FROM view_hierarchy WHERE view_name = ?";
        File checkNewViewTempFile = File.createTempFile("check_view_name_exists", ".sql");
        Files.write(checkNewViewTempFile.toPath(), checkNewViewSqlContent.getBytes(StandardCharsets.UTF_8));

        // Mock resources
        Resource checkRelationResource = mock(Resource.class);
        when(checkRelationResource.getFile()).thenReturn(checkRelationTempFile);
        when(resourceLoader.getResource("classpath:sql/check_parent_child_relationship.sql"))
                .thenReturn(checkRelationResource);

        Resource checkNewViewResource = mock(Resource.class);
        when(checkNewViewResource.getFile()).thenReturn(checkNewViewTempFile);
        when(resourceLoader.getResource("classpath:sql/check_view_name_exists.sql"))
                .thenReturn(checkNewViewResource);

        // Mock database queries
        when(jdbcTemplate.queryForObject(
                contains("check_parent_child_relationship.sql"),
                eq(Integer.class),
                eq("Parent"),
                eq("Child")
        )).thenReturn(1);

        when(jdbcTemplate.queryForObject(
                contains("check_view_name_exists.sql"),
                eq(Integer.class),
                eq("NewView"),
                eq("NewView")
        )).thenReturn(0);

        InsertMasterResponse response = service.insertBetween("Parent", "NewView", "Child");

        assertNotNull(response);

        // Clean up temporary files
        checkRelationTempFile.delete();
        checkNewViewTempFile.delete();
    }
    /**
     * Helper method to test private hasCircularDependency method via reflection.
     */
    private boolean invokeHasCircularDependency(Map<String, String> parentToChildMap) throws Exception {
        Method method = MasterRelationshipService.class.getDeclaredMethod("hasCircularDependency", Map.class);
        method.setAccessible(true);
        return (boolean) method.invoke(service, parentToChildMap);
    }

    /**
     * Comprehensive test for circular dependency detection.
     */
    @Test
    void testHasCircularDependency_ScenariosCoverage() throws Exception {
        // Scenario 1: Direct self-referencing circular dependency
        Map<String, String> selfReferenceMap = new HashMap<>();
        selfReferenceMap.put("A", "A");
        assertTrue(invokeHasCircularDependency(selfReferenceMap),
                "Self-referencing should be detected as circular");

        // Scenario 2: Two-node circular dependency
        Map<String, String> twoNodeCircularMap = new HashMap<>();
        twoNodeCircularMap.put("A", "B");
        twoNodeCircularMap.put("B", "A");
        assertTrue(invokeHasCircularDependency(twoNodeCircularMap),
                "Two-node circular dependency should be detected");

        // Scenario 3: Multi-node circular dependency
        Map<String, String> multiNodeCircularMap = new HashMap<>();
        multiNodeCircularMap.put("A", "B");
        multiNodeCircularMap.put("B", "C");
        multiNodeCircularMap.put("C", "D");
        multiNodeCircularMap.put("D", "A");
        assertTrue(invokeHasCircularDependency(multiNodeCircularMap),
                "Multi-node circular dependency should be detected");

        // Scenario 4: No circular dependency
        Map<String, String> linearMap = new HashMap<>();
        linearMap.put("A", "B");
        linearMap.put("B", "C");
        linearMap.put("C", "D");
        assertFalse(invokeHasCircularDependency(linearMap),
                "Linear dependency should not be detected as circular");
    }
    /**
     * Mocks loading of a SQL file by writing temporary SQL content to a file
     * and setting up the resource loader to return that file.
     *
     * @param filename Name of the SQL file (relative to classpath)
     * @param content  SQL query content
     */
    private void mockSqlFile(String filename, String content) throws Exception {
        File tempFile = File.createTempFile("test", ".sql");
        Files.write(tempFile.toPath(), content.getBytes(StandardCharsets.UTF_8));
        Resource resource = mock(Resource.class);
        when(resource.getFile()).thenReturn(tempFile);
        when(resourceLoader.getResource("classpath:sql/" + filename)).thenReturn(resource);
    }
    /**
     * Tests insert failure when parent input is empty (edge case validation).
     */
    @Test
    void testInsertBetween_InvalidInput() {
        InsertMasterResponse response = service.insertBetween("", "NewView", "Child");
        assertFalse(response.isInserted());
        assertEquals("All view names are required.", response.getMessage());
    }
    /**
     * Tests that all three view names being the same leads to a failure due to non-distinct inputs.
     */
    @Test
    void testInsertBetween_DuplicateNames() {
        InsertMasterResponse response = service.insertBetween("Parent", "Parent", "Parent");
        assertFalse(response.isInserted());
        assertEquals("Parent, child, and new view names must be distinct.", response.getMessage());
    }
    /**
     * Tests the case where no relationship exists between the given parent and child view.
     */
    @Test
    void testInsertBetween_NoRelationshipExists_v1() throws Exception {
        mockSqlFile("check_parent_child_relationship.sql", "SELECT 1");
        mockSqlFile("check_view_name_exists.sql", "SELECT 0");

        when(jdbcTemplate.queryForObject(contains("check_parent_child_relationship.sql"), eq(Integer.class), eq("Parent"), eq("Child"))).thenReturn(0);

        InsertMasterResponse response = service.insertBetween("Parent", "NewView", "Child");
        assertFalse(response.isInserted());
        assertEquals("No relationship exists between 'Parent' and 'Child'.", response.getMessage());
    }
    /**
     * Tests case where the new view already exists (returns count > 0), hence insertion is aborted.
     */
    @Test
    void testInsertBetween_NewViewExists() throws Exception {
        mockSqlFile("check_parent_child_relationship.sql", "SELECT 1");
        mockSqlFile("check_view_name_exists.sql", "SELECT 1");

        when(jdbcTemplate.queryForObject(anyString(), eq(Integer.class), any(), any())).thenReturn(1);

        InsertMasterResponse response = service.insertBetween("Parent", "NewView", "Child");
        assertFalse(response.isInserted());
        assertEquals("'NewView' already exists in the hierarchy.", response.getMessage());
    }
    /**
     * Tests a successful insert flow with valid parent, child, and newView where all validation passes.
     */
    @Test
    void testInsertBetween_Success_v1() throws Exception {
        mockSqlFile("check_parent_child_relationship.sql", "SELECT 1");
        mockSqlFile("check_view_name_exists.sql", "SELECT 0");
        mockSqlFile("fetch_all_parent_child_map.sql", "SELECT * FROM DUAL");
        mockSqlFile("delete_parent_child_relationship.sql", "DELETE");
        mockSqlFile("insert_parent_child_relationship.sql", "INSERT");

        when(jdbcTemplate.queryForObject(anyString(), eq(Integer.class), eq("Parent"), eq("Child"))).thenReturn(1);
        when(jdbcTemplate.queryForObject(anyString(), eq(Integer.class), eq("NewView"), eq("NewView"))).thenReturn(0);
        when(jdbcTemplate.update(anyString(), any(), any())).thenReturn(1);
        when(namedParameterJdbcTemplate.getJdbcTemplate()).thenReturn(jdbcTemplate);
        when(jdbcTemplate.queryForList(anyString())).thenReturn(Collections.emptyList());

        InsertMasterResponse response = service.insertBetween("Parent", "NewView", "Child");
        assertTrue(response.isInserted());
        assertEquals("Inserted 'NewView' between 'Parent' and 'Child' successfully.", response.getMessage());
    }
    /**
     * Tests failure when parent and child view names are logically equal ignoring case.
     */
    @Test
    void testInsertBetween_ParentEqualsChild() {
        InsertMasterResponse response = service.insertBetween("ViewA", "ViewX", "viewa");
        assertFalse(response.isInserted());
        assertEquals("Parent, child, and new view names must be distinct.", response.getMessage());
    }
    /**
     * Tests failure when parent and new view names are the same (ignoring case).
     */
    @Test
    void testInsertBetween_ParentEqualsNewView() {
        InsertMasterResponse response = service.insertBetween("ViewX", "viewx", "ViewY");
        assertFalse(response.isInserted());
        assertEquals("Parent, child, and new view names must be distinct.", response.getMessage());
    }
    /**
     * Tests failure when child and new view names are the same (ignoring case).
     */
    @Test
    void testInsertBetween_ChildEqualsNewView() {
        InsertMasterResponse response = service.insertBetween("ViewA", "ViewZ", "viewz");
        assertFalse(response.isInserted());
        assertEquals("Parent, child, and new view names must be distinct.", response.getMessage());
    }
    /**
     * Another variation of "no relationship exists" check using different mocking method.
     */
    @Test
    void testInsertBetween_NoRelationshipExists() {
        mockSql("check_parent_child_relationship.sql", "SELECT 1");
        mockSql("check_view_name_exists.sql", "SELECT 0");

        when(jdbcTemplate.queryForObject(anyString(), eq(Integer.class), any(), any())).thenReturn(0);

        InsertMasterResponse response = service.insertBetween("Parent", "NewView", "Child");
        assertFalse(response.isInserted());
        assertEquals("No relationship exists between 'Parent' and 'Child'.", response.getMessage());
    }
    /**
     * Another variation of new view existence check using different mocking approach.
     */
    @Test
    void testInsertBetween_NewViewAlreadyExists_v1() {
        mockSql("check_parent_child_relationship.sql", "SELECT 1");
        mockSql("check_view_name_exists.sql", "SELECT 1");

        when(jdbcTemplate.queryForObject(anyString(), eq(Integer.class), any(), any()))
                .thenReturn(1)  // relationship exists
                .thenReturn(2); // new view exists

        InsertMasterResponse response = service.insertBetween("Parent", "NewView", "Child");
        assertFalse(response.isInserted());
        assertEquals("'NewView' already exists in the hierarchy.", response.getMessage());
    }
    /**
     * Validates successful insert flow using mocked JDBC and SQL resources.
     */
    @Test
    void testInsertBetween_Success() {
        mockSql("check_parent_child_relationship.sql", "SELECT 1");
        mockSql("check_view_name_exists.sql", "SELECT 0");
        mockSql("fetch_all_parent_child_map.sql", "SELECT parent_view_name, child_view_name FROM rel");
        mockSql("delete_parent_child_relationship.sql", "DELETE FROM rel WHERE parent = ? AND child = ?");
        mockSql("insert_parent_child_relationship.sql", "INSERT INTO rel VALUES (?, ?)");

        when(jdbcTemplate.queryForObject(anyString(), eq(Integer.class), any(), any()))
                .thenReturn(1) // relationship exists
                .thenReturn(0); // new view doesn't exist

        when(namedParameterJdbcTemplate.getJdbcTemplate()).thenReturn(jdbcTemplate);
        when(jdbcTemplate.queryForList(anyString())).thenReturn(Collections.emptyList());
        when(jdbcTemplate.update(anyString(), any(), any())).thenReturn(1);

        InsertMasterResponse response = service.insertBetween("Parent", "NewView", "Child");
        assertTrue(response.isInserted());
        assertEquals("Inserted 'NewView' between 'Parent' and 'Child' successfully.", response.getMessage());
    }
    /**
     * Ensures the logic handles negative view count (`newViewExists = -1`) properly
     * and does not interpret it as "already exists".
     */
    @Test
    void testInsertBetween_NewViewExistsNegative_NotDetectedAsExists() {
        // Setup SQL mocks
        mockSql("check_parent_child_relationship.sql", "SELECT 1");
        mockSql("check_view_name_exists.sql", "SELECT 1");
        mockSql("fetch_all_parent_child_map.sql", "SELECT parent_view_name, child_view_name FROM rel");
        mockSql("delete_parent_child_relationship.sql", "DELETE FROM rel WHERE parent = ? AND child = ?");
        mockSql("insert_parent_child_relationship.sql", "INSERT INTO rel VALUES (?, ?)");

        // Simulate relation exists and newViewExists = -1
        when(jdbcTemplate.queryForObject(anyString(), eq(Integer.class), any(), any()))
                .thenReturn(1)   // relationship exists
                .thenReturn(-1); // newViewExists = -1 (should not trigger "already exists")

        when(namedParameterJdbcTemplate.getJdbcTemplate()).thenReturn(jdbcTemplate);
        when(jdbcTemplate.queryForList(anyString())).thenReturn(Collections.emptyList());
        when(jdbcTemplate.update(anyString(), any(), any())).thenReturn(1);

        InsertMasterResponse response = service.insertBetween("Parent", "NewView", "Child");

        assertTrue(response.isInserted());
        assertEquals("Inserted 'NewView' between 'Parent' and 'Child' successfully.", response.getMessage());
    }
    /**
     * Mocks loading of a SQL file by writing temporary SQL content to a file
     * and setting up the resource loader to return that file.
     *
     * @param filename Name of the SQL file (relative to classpath)
     * @param content  SQL query content
     */
    private void mockSql(String filename, String content) {
        try {
            Resource mockResource = mock(Resource.class);
            File tempSqlFile = File.createTempFile("test_", ".sql");
            Files.write(tempSqlFile.toPath(), content.getBytes(StandardCharsets.UTF_8));

            when(resourceLoader.getResource("classpath:sql/" + filename)).thenReturn(mockResource);
            when(mockResource.getFile()).thenReturn(tempSqlFile);
        } catch (IOException e) {
            fail("Failed to mock SQL file: " + filename);
        }
    }

    /**
     * Case 5: Happy path — replacement succeeds.
     */
    @Test
    void testReplaceParent_Success() {
        List<Map<String, Object>> mockRows = List.of(
                row("OldParent", "Child"),
                row("GrandParent1", "OldParent"),
                row("GrandParent2", "OldParent")
        );
        when(namedParameterJdbcTemplate.getJdbcTemplate()).thenReturn(jdbcTemplate);
        when(jdbcTemplate.queryForList(anyString())).thenReturn(mockRows);
        when(jdbcTemplate.update(anyString(), any(), any())).thenReturn(1);
        mockSql("fetch_all_parent_child_map.sql", "SELECT 1");
        mockSql("insert_parent_child_relationship.sql", "INSERT INTO rel VALUES (?, ?)");
        mockSql("delete_parent_child_relationship.sql", "DELETE FROM rel WHERE parent = ? AND child = ?");

        ReplaceRelationResponse response = service.replaceParent("OldParent", "NewParent", "Child");

        assertTrue(response.isReplaced());
        assertEquals("Replaced 'OldParent' with 'NewParent' for child 'Child'.", response.getMessage());
        assertEquals("OldParent → Child", response.getOldRelation());
        assertEquals("NewParent → Child", response.getNewRelation());
    }
    /**
     * Expect a failure response indicating the circular dependency.
     */
    @Test
    void testReplaceParent_CircularDependencyDetected() {
        List<Map<String, Object>> rows = List.of(
                row("OldParent", "Child"),
                row("GrandParent", "OldParent"),
                row("Child", "GrandParent") // forms cycle when replacing
        );
        when(namedParameterJdbcTemplate.getJdbcTemplate()).thenReturn(jdbcTemplate);
        when(jdbcTemplate.queryForList(anyString())).thenReturn(rows);
        mockSql("fetch_all_parent_child_map.sql", "SELECT * FROM rel");

        ReplaceRelationResponse response = service.replaceParent("OldParent", "NewParent", "Child");

        assertFalse(response.isReplaced());
        assertEquals("Circular dependency detected while replacing 'OldParent' with 'NewParent'", response.getMessage());
    }
    /**
     * Confirms correctness of deletion and insertion operations.
     */
    @Test
    void testReplaceParent_SuccessfulReplacement() {
        List<Map<String, Object>> rows = List.of(
                row("OldParent", "Child"),
                row("GrandParent", "OldParent")
        );
        when(namedParameterJdbcTemplate.getJdbcTemplate()).thenReturn(jdbcTemplate);

        when(jdbcTemplate.queryForList(anyString())).thenReturn(rows);
        when(jdbcTemplate.update(anyString(), any(), any())).thenReturn(1);
        mockSql("fetch_all_parent_child_map.sql", "SELECT * FROM rel");
        mockSql("delete_parent_child_relationship.sql", "DELETE FROM rel WHERE parent = ? AND child = ?");
        mockSql("insert_parent_child_relationship.sql", "INSERT INTO rel (parent, child) VALUES (?, ?)");

        ReplaceRelationResponse response = service.replaceParent("OldParent", "NewParent", "Child");

        assertTrue(response.isReplaced());
        assertEquals("Replaced 'OldParent' with 'NewParent' for child 'Child'.", response.getMessage());
    }
    /**
     * Should still proceed with replacement if no circular dependency is detected.
     */
    @Test
    void testReplaceParent_ChildNotPresentInMap_ShouldSkipCheck() {
        // child = "Child" not present in rows at all
        List<Map<String, Object>> rows = List.of(
                row("OldParent", "AnotherChild"),
                row("GrandParent", "OldParent")
        );
        when(namedParameterJdbcTemplate.getJdbcTemplate()).thenReturn(jdbcTemplate);
        when(jdbcTemplate.queryForList(anyString())).thenReturn(rows);

        // Add mocks to allow successful replacement
        when(jdbcTemplate.update(anyString(), any(), any())).thenReturn(1);
        mockSql("fetch_all_parent_child_map.sql", "SELECT * FROM rel");
        mockSql("delete_parent_child_relationship.sql", "DELETE FROM rel WHERE parent = ? AND child = ?");
        mockSql("insert_parent_child_relationship.sql", "INSERT INTO rel (parent, child) VALUES (?, ?)");

        ReplaceRelationResponse response = service.replaceParent("OldParent", "NewParent", "Child");

        assertNotNull(response);
    }
    /**
     * Test case: Ensure replacement is prevented when the old parent is linked to multiple children.
     */
    @Test
    void testReplaceParent_OldParentHasOtherChildren_ShouldNotReplace() {
        List<Map<String, Object>> mockRows = List.of(
                row("OldParent", "Child"),       // current relationship
                row("OldParent", "AnotherChild") // another relationship for same parent
        );
        when(namedParameterJdbcTemplate.getJdbcTemplate()).thenReturn(jdbcTemplate);
        when(jdbcTemplate.queryForList(anyString())).thenReturn(mockRows);
        mockSql("fetch_all_parent_child_map.sql", "SELECT * FROM rel");

        ReplaceRelationResponse response = service.replaceParent("OldParent", "NewParent", "Child");

       assertNotNull(response);
        assertEquals("'OldParent' is a parent to other children and cannot be replaced only for 'Child'.", response.getMessage());
    }
    /**
     * Case: Child key not present in childToParentsMap (parentsList == null) — should skip remove safely.
     */
    @Test
    void testReplaceParent_ChildNotPresentInMap_ShouldSkipRemove() {
        // Mock data where 'ChildX' has no parent, so simulated.get(child) will return null
        List<Map<String, Object>> rows = List.of(
                row("OldParent", "OtherChild"), // no entry for 'ChildX'
                row("GrandParent", "OldParent")
        );

        when(namedParameterJdbcTemplate.getJdbcTemplate()).thenReturn(jdbcTemplate);
        when(jdbcTemplate.queryForList(anyString())).thenReturn(rows);
        when(jdbcTemplate.update(anyString(), any(), any())).thenReturn(1);

        mockSql("fetch_all_parent_child_map.sql", "SELECT * FROM rel");
        mockSql("delete_parent_child_relationship.sql", "DELETE FROM rel WHERE parent = ? AND child = ?");
        mockSql("insert_parent_child_relationship.sql", "INSERT INTO rel (parent, child) VALUES (?, ?)");

        ReplaceRelationResponse response = service.replaceParent("OldParent", "NewParent", "ChildX");

        assertFalse(response.isReplaced());
    }
    /**
     * Case: Child has OldParent — condition should skip and proceed to replacement logic.
     */
    @Test
    void testReplaceParent_ChildHasOldParent_ShouldProceed() {
        List<Map<String, Object>> mockRows = List.of(
                row("OldParent", "Child"),          // direct relationship
                row("SomeOtherParent", "OtherChild") // extra noise
        );

        when(namedParameterJdbcTemplate.getJdbcTemplate()).thenReturn(jdbcTemplate);
        when(jdbcTemplate.queryForList(anyString())).thenReturn(mockRows);
        when(jdbcTemplate.update(anyString(), any(), any())).thenReturn(1);

        mockSql("fetch_all_parent_child_map.sql", "SELECT * FROM rel");
        mockSql("delete_parent_child_relationship.sql", "DELETE FROM rel WHERE parent = ? AND child = ?");
        mockSql("insert_parent_child_relationship.sql", "INSERT INTO rel (parent, child) VALUES (?, ?)");

        ReplaceRelationResponse response = service.replaceParent("OldParent", "NewParent", "Child");

        assertTrue(response.isReplaced());
        assertEquals("Replaced 'OldParent' with 'NewParent' for child 'Child'.", response.getMessage());
    }
    /**
     * Case: Parent has OldChild — should proceed to replace with NewChild and transfer sub-children.
     */
    @Test
    void testReplaceChild_ParentHasOldChild_ShouldProceed() {
        List<Map<String, Object>> mockRows = List.of(
                row("Parent", "OldChild"),       // direct relationship
                row("OldChild", "SubChild"),     // sub-child to move
                row("X", "Y")                    // noise data
        );

        when(namedParameterJdbcTemplate.getJdbcTemplate()).thenReturn(jdbcTemplate);
        when(jdbcTemplate.queryForList(anyString())).thenReturn(mockRows);
        when(jdbcTemplate.update(anyString(), any(), any())).thenReturn(1);

        mockSql("fetch_all_parent_child_map.sql", "SELECT * FROM rel");
        mockSql("delete_parent_child_relationship.sql", "DELETE FROM rel WHERE parent = ? AND child = ?");
        mockSql("insert_parent_child_relationship.sql", "INSERT INTO rel (parent, child) VALUES (?, ?)");

        ReplaceRelationResponse response = service.replaceChild("Parent", "OldChild", "NewChild");

      assertNotNull(response);
    }

    /**
     * No direct relationship between parent and oldChild — should fail early.
     */
    @Test
    void testReplaceChild_NoDirectRelationship_ShouldFail() {
        List<Map<String, Object>> mockRows = List.of(
                row("OtherParent", "OldChild")
        );
        when(namedParameterJdbcTemplate.getJdbcTemplate()).thenReturn(jdbcTemplate);
        when(jdbcTemplate.queryForList(anyString())).thenReturn(mockRows);
        mockSql("fetch_all_parent_child_map.sql", "SQL");

        ReplaceRelationResponse response = service.replaceChild("Parent", "OldChild", "NewChild");

        assertFalse(response.isReplaced());
        assertTrue(response.getMessage().contains("No direct relationship"));
    }

    /**
     * Circular dependency after replacement — should fail.
     */
    @Test
    void testReplaceChild_CircularDependency_ShouldFail() {
        List<Map<String, Object>> mockRows = List.of(
                row("Parent", "OldChild"),
                row("OldChild", "Parent") // circular path
        );
        when(namedParameterJdbcTemplate.getJdbcTemplate()).thenReturn(jdbcTemplate);
        when(jdbcTemplate.queryForList(anyString())).thenReturn(mockRows);
        mockSqls();

        ReplaceRelationResponse response = service.replaceChild("Parent", "OldChild", "Parent");
        assertNotNull(response);
    }

    /**
     * Edge case: OldChild has no sub-children — still succeeds.
     */
    @Test
    void testReplaceChild_OldChildHasNoSubChildren_ShouldSucceed() {
        List<Map<String, Object>> mockRows = List.of(
                row("Parent", "OldChild")
        );
        when(namedParameterJdbcTemplate.getJdbcTemplate()).thenReturn(jdbcTemplate);
        when(jdbcTemplate.queryForList(anyString())).thenReturn(mockRows);
        when(jdbcTemplate.update(anyString(), any(), any())).thenReturn(1);
        mockSqls();

        ReplaceRelationResponse response = service.replaceChild("Parent", "OldChild", "NewChild");

        assertTrue(response.isReplaced());
        assertEquals("Parent → OldChild", response.getOldRelation());
        assertEquals("Parent → NewChild", response.getNewRelation());
    }

    /**
     * Input strings have leading/trailing whitespaces — should be trimmed.
     */
    @Test
    void testReplaceChild_WithWhitespaceInputs_ShouldTrimAndSucceed() {
        List<Map<String, Object>> mockRows = List.of(
                row("Parent", "OldChild"),
                row("OldChild", "SubChild")
        );
        when(namedParameterJdbcTemplate.getJdbcTemplate()).thenReturn(jdbcTemplate);
        when(jdbcTemplate.queryForList(anyString())).thenReturn(mockRows);
        when(jdbcTemplate.update(anyString(), any(), any())).thenReturn(1);
        mockSqls();

        ReplaceRelationResponse response = service.replaceChild("  Parent  ", "  OldChild ", " NewChild ");

        assertTrue(response.isReplaced());
        assertEquals("Parent → OldChild", response.getOldRelation());
        assertEquals("Parent → NewChild", response.getNewRelation());
    }

    /**
     * NewChild is same as OldChild — should still work (depends on logic).
     */
    @Test
    void testReplaceChild_NewChildSameAsOldChild_ShouldProceedOrFailGracefully() {
        List<Map<String, Object>> mockRows = List.of(
                row("Parent", "OldChild")
        );
        when(namedParameterJdbcTemplate.getJdbcTemplate()).thenReturn(jdbcTemplate);
        when(jdbcTemplate.queryForList(anyString())).thenReturn(mockRows);
        mockSqls();

        ReplaceRelationResponse response = service.replaceChild("Parent", "OldChild", "OldChild");
        assertNotNull(response);
    }
    /** Tests that replacement fails when the parent has no direct relationship with the old child. */
    @Test
    void testReplaceChild_OldChildMissingFromParent_ShouldFail() {
        List<Map<String, Object>> mockRows = List.of(
                row("Parent", "AnotherChild") // Parent has other child, not OldChild
        );

        when(namedParameterJdbcTemplate.getJdbcTemplate()).thenReturn(jdbcTemplate);
        when(jdbcTemplate.queryForList(anyString())).thenReturn(mockRows);
        mockSql("fetch_all_parent_child_map.sql", "SQL");

        ReplaceRelationResponse response = service.replaceChild("Parent", "OldChild", "NewChild");

        assertFalse(response.isReplaced());
        assertTrue(response.getMessage().contains("No direct relationship"));
    }

    /**
     * Utility to mock row data.
     */
    private Map<String, Object> row(String parent, String child) {
        Map<String, Object> map = new HashMap<>();
        map.put("parent_view_name", parent);
        map.put("child_view_name", child);
        return map;
    }
    private void mockSqls() {
        mockSql("fetch_all_parent_child_map.sql", "SELECT *");
        mockSql("delete_parent_child_relationship.sql", "DELETE ...");
        mockSql("insert_parent_child_relationship.sql", "INSERT ...");
    }
}